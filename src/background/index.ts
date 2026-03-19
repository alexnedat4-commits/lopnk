const PENDING_REQUESTS = new Map<string, { resolve: (v: unknown) => void; reject: (e: Error) => void }>()

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'PING') {
    sendResponse({ type: 'PONG' })
    return
  }

  if (message.type === 'DAPP_REQUEST') {
    handleDAppRequest(message, sendResponse)
    return true
  }

  if (message.type === 'DAPP_RESPONSE') {
    const pending = PENDING_REQUESTS.get(message.requestId)
    if (pending) {
      if (message.error) {
        pending.reject(new Error(message.error))
      } else {
        pending.resolve(message.result)
      }
      PENDING_REQUESTS.delete(message.requestId)
    }
    return
  }
})

async function handleDAppRequest(
  message: { method: string; params: unknown[]; requestId: string; origin: string },
  sendResponse: (r: unknown) => void
) {
  try {
    const result = await storage_get('okx_vault')
    if (!result) {
      sendResponse({ error: { code: 4001, message: 'Wallet not found' } })
      return
    }

    if (message.method === 'eth_accounts' || message.method === 'eth_requestAccounts') {
      const session = await storage_get_session('okx_session')
      if (!session) {
        await showApprovalPopup(message)
        sendResponse({ error: { code: 4001, message: 'User rejected request' } })
        return
      }
      const vault = JSON.parse(result)
      const activeAccount = vault.accounts.find((a: { id: string }) => a.id === vault.activeAccountId)
      sendResponse({ result: activeAccount ? [activeAccount.address] : [] })
      return
    }

    if (message.method === 'eth_chainId') {
      const networkId = await chrome.storage.local.get('okx_active_network')
      sendResponse({ result: '0x1' })
      return
    }

    if (message.method === 'personal_sign' || message.method === 'eth_sendTransaction') {
      await showApprovalPopup(message)
      sendResponse({ error: { code: 4001, message: 'Please approve in the wallet popup' } })
      return
    }

    sendResponse({ error: { code: 4200, message: `Method ${message.method} not supported` } })
  } catch (e) {
    sendResponse({ error: { code: -32603, message: 'Internal error' } })
  }
}

async function showApprovalPopup(message: unknown) {
  await chrome.windows.create({
    url: chrome.runtime.getURL('popup.html') + `#approval`,
    type: 'popup',
    width: 380,
    height: 620,
    focused: true,
  })
}

async function storage_get(key: string): Promise<string | null> {
  const result = await chrome.storage.local.get(key)
  return result[key] ?? null
}

async function storage_get_session(key: string): Promise<string | null> {
  try {
    const result = await chrome.storage.session.get(key)
    return result[key] ?? null
  } catch {
    return null
  }
}

chrome.alarms.create('keepAlive', { periodInMinutes: 0.5 })
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'keepAlive') {
    chrome.storage.session.get('okx_last_unlock').then(result => {
      const lastUnlock = result['okx_last_unlock'] as number | undefined
      if (!lastUnlock) return
      chrome.storage.local.get('okx_settings').then(settingsResult => {
        try {
          const settings = settingsResult['okx_settings'] ? JSON.parse(settingsResult['okx_settings']) : null
          const autoLockMs = (settings?.autoLockMinutes ?? 15) * 60 * 1000
          if (Date.now() - lastUnlock > autoLockMs) {
            chrome.storage.session.remove(['okx_session', 'okx_last_unlock'])
          }
        } catch {}
      })
    })
  }
})

export {}

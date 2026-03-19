const okxWalletProvider = {
  isOKX: true,
  isOKExWallet: true,
  isMetaMask: false,

  _listeners: {} as Record<string, ((...args: unknown[]) => void)[]>,

  on(event: string, listener: (...args: unknown[]) => void) {
    if (!this._listeners[event]) this._listeners[event] = []
    this._listeners[event].push(listener)
  },

  removeListener(event: string, listener: (...args: unknown[]) => void) {
    if (!this._listeners[event]) return
    this._listeners[event] = this._listeners[event].filter(l => l !== listener)
  },

  emit(event: string, ...args: unknown[]) {
    const listeners = this._listeners[event] ?? []
    listeners.forEach(l => l(...args))
  },

  request({ method, params = [] }: { method: string; params?: unknown[] }): Promise<unknown> {
    return new Promise((resolve, reject) => {
      const requestId = Math.random().toString(36).slice(2)
      const messageChannel = new MessageChannel()

      window.postMessage({
        type: '__OKX_BRIDGE__',
        direction: 'from-page',
        requestId,
        method,
        params,
      }, '*')

      const handleResponse = (event: MessageEvent) => {
        if (
          event.source !== window ||
          event.data?.type !== '__OKX_BRIDGE__' ||
          event.data?.direction !== 'from-extension' ||
          event.data?.requestId !== requestId
        ) return

        window.removeEventListener('message', handleResponse)
        if (event.data.error) {
          reject(Object.assign(new Error(event.data.error.message), { code: event.data.error.code }))
        } else {
          resolve(event.data.result)
        }
      }

      window.addEventListener('message', handleResponse)
      setTimeout(() => {
        window.removeEventListener('message', handleResponse)
        reject(new Error('Request timeout'))
      }, 30000)
    })
  },

  send(method: string, params?: unknown[]) {
    return this.request({ method, params })
  },

  sendAsync(payload: { method: string; params?: unknown[] }, callback: (error: Error | null, result: unknown) => void) {
    this.request(payload)
      .then(result => callback(null, { id: (payload as { id?: number }).id, jsonrpc: '2.0', result }))
      .catch(error => callback(error, null))
  },

  enable() {
    return this.request({ method: 'eth_requestAccounts' })
  },
}

window.addEventListener('message', async (event) => {
  if (
    event.source !== window ||
    event.data?.type !== '__OKX_BRIDGE__' ||
    event.data?.direction !== 'from-page'
  ) return

  const { requestId, method, params } = event.data

  try {
    const response = await chrome.runtime.sendMessage({
      type: 'DAPP_REQUEST',
      method,
      params,
      requestId,
      origin: window.location.origin,
    })

    window.postMessage({
      type: '__OKX_BRIDGE__',
      direction: 'from-extension',
      requestId,
      result: response?.result,
      error: response?.error,
    }, '*')
  } catch (e) {
    window.postMessage({
      type: '__OKX_BRIDGE__',
      direction: 'from-extension',
      requestId,
      error: { code: -32603, message: 'Extension error' },
    }, '*')
  }
})

if (typeof window !== 'undefined') {
  Object.defineProperty(window, 'okxwallet', {
    value: okxWalletProvider,
    writable: false,
    configurable: false,
  })

  Object.defineProperty(window, 'okxEthereumProvider', {
    value: okxWalletProvider,
    writable: false,
    configurable: false,
  })

  const announceProvider = () => {
    window.dispatchEvent(new CustomEvent('eip6963:announceProvider', {
      detail: {
        info: {
          uuid: 'okx-wallet-extension',
          name: 'OKX Wallet',
          icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23000"/><text y=".9em" font-size="80" x="50%" text-anchor="middle" dominant-baseline="center" fill="%23b0f127">O</text></svg>',
          rdns: 'com.okx.wallet',
        },
        provider: okxWalletProvider,
      },
    }))
  }

  window.addEventListener('eip6963:requestProvider', announceProvider)
  announceProvider()
}

export {}

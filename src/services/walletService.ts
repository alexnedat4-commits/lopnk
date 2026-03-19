import * as bip39 from 'bip39'
import { HDNodeWallet, ethers } from 'ethers'
import { STORAGE_KEYS } from '@/lib/constants'
import { encryptData, decryptData } from '@/lib/crypto'
import type { EncryptedVault, WalletAccount } from '@/types'

const EVM_DERIVATION_PATH = "m/44'/60'/0'/0"
const SOL_DERIVATION_PATH = "m/44'/501'/0'/0'"

export async function generateMnemonic(): Promise<string> {
  return bip39.generateMnemonic(128)
}

export async function validateMnemonic(mnemonic: string): Promise<boolean> {
  return bip39.validateMnemonic(mnemonic.trim())
}

export function deriveEVMAddress(mnemonic: string, index = 0): string {
  const wallet = ethers.HDNodeWallet.fromPhrase(
    mnemonic.trim(),
    undefined,
    `${EVM_DERIVATION_PATH}/${index}`
  )
  return wallet.address
}

export function deriveEVMPrivateKey(mnemonic: string, index = 0): string {
  const wallet = ethers.HDNodeWallet.fromPhrase(
    mnemonic.trim(),
    undefined,
    `${EVM_DERIVATION_PATH}/${index}`
  )
  return wallet.privateKey
}

export async function createVault(mnemonic: string, password: string): Promise<EncryptedVault> {
  const address = deriveEVMAddress(mnemonic, 0)
  const account: WalletAccount = {
    id: crypto.randomUUID(),
    name: 'Account 1',
    address,
    index: 0,
    createdAt: Date.now(),
  }
  const { encrypted, salt, iv } = encryptData(mnemonic.trim(), password)
  return {
    encryptedMnemonic: encrypted,
    salt,
    iv,
    accounts: [account],
    activeAccountId: account.id,
  }
}

export async function unlockVault(vault: EncryptedVault, password: string): Promise<string> {
  return decryptData(vault.encryptedMnemonic, vault.salt, vault.iv, password)
}

export async function addAccount(vault: EncryptedVault, password: string): Promise<{ vault: EncryptedVault; account: WalletAccount }> {
  const mnemonic = await unlockVault(vault, password)
  const newIndex = vault.accounts.length
  const address = deriveEVMAddress(mnemonic, newIndex)
  const account: WalletAccount = {
    id: crypto.randomUUID(),
    name: `Account ${newIndex + 1}`,
    address,
    index: newIndex,
    createdAt: Date.now(),
  }
  const updatedVault: EncryptedVault = {
    ...vault,
    accounts: [...vault.accounts, account],
    activeAccountId: account.id,
  }
  return { vault: updatedVault, account }
}

export async function saveVault(vault: EncryptedVault): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEYS.VAULT]: JSON.stringify(vault) })
}

export async function loadVault(): Promise<EncryptedVault | null> {
  const result = await chrome.storage.local.get(STORAGE_KEYS.VAULT)
  const raw = result[STORAGE_KEYS.VAULT]
  if (!raw) return null
  try {
    return JSON.parse(raw) as EncryptedVault
  } catch {
    return null
  }
}

export async function clearVault(): Promise<void> {
  await chrome.storage.local.remove([STORAGE_KEYS.VAULT, STORAGE_KEYS.SESSION_KEY])
}

export async function saveSession(decryptedMnemonic: string): Promise<void> {
  await chrome.storage.session.set({
    [STORAGE_KEYS.SESSION_KEY]: decryptedMnemonic,
    [STORAGE_KEYS.LAST_UNLOCK]: Date.now(),
  })
}

export async function loadSession(): Promise<string | null> {
  try {
    const result = await chrome.storage.session.get([
      STORAGE_KEYS.SESSION_KEY,
      STORAGE_KEYS.LAST_UNLOCK,
    ])
    const mnemonic = result[STORAGE_KEYS.SESSION_KEY]
    const lastUnlock = result[STORAGE_KEYS.LAST_UNLOCK] as number | undefined
    if (!mnemonic || !lastUnlock) return null
    const settings = await loadSettings()
    const autoLockMs = (settings?.autoLockMinutes ?? 15) * 60 * 1000
    if (Date.now() - lastUnlock > autoLockMs) {
      await clearSession()
      return null
    }
    return mnemonic
  } catch {
    return null
  }
}

export async function clearSession(): Promise<void> {
  await chrome.storage.session.remove([STORAGE_KEYS.SESSION_KEY, STORAGE_KEYS.LAST_UNLOCK])
}

export function getWalletForSigning(mnemonic: string, index: number): HDNodeWallet {
  return ethers.HDNodeWallet.fromPhrase(
    mnemonic.trim(),
    undefined,
    `${EVM_DERIVATION_PATH}/${index}`
  )
}

async function loadSettings() {
  const result = await chrome.storage.local.get(STORAGE_KEYS.SETTINGS)
  const raw = result[STORAGE_KEYS.SETTINGS]
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export async function importWalletFromPrivateKey(
  privateKey: string,
  password: string,
  existingVault: EncryptedVault | null
): Promise<{ vault: EncryptedVault; account: WalletAccount }> {
  const wallet = new ethers.Wallet(privateKey.startsWith('0x') ? privateKey : `0x${privateKey}`)
  const index = existingVault ? existingVault.accounts.length : 0
  const account: WalletAccount = {
    id: crypto.randomUUID(),
    name: `Account ${index + 1}`,
    address: wallet.address,
    index,
    createdAt: Date.now(),
  }

  let vault: EncryptedVault
  if (existingVault) {
    vault = {
      ...existingVault,
      accounts: [...existingVault.accounts, account],
      activeAccountId: account.id,
    }
  } else {
    const fakeMnemonic = privateKey
    const { encrypted, salt, iv } = encryptData(fakeMnemonic, password)
    vault = {
      encryptedMnemonic: encrypted,
      salt,
      iv,
      accounts: [account],
      activeAccountId: account.id,
    }
  }
  return { vault, account }
}

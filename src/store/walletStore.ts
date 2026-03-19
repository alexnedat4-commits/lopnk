import { create } from 'zustand'
import type { EncryptedVault, WalletAccount, Token, NFTItem, Transaction } from '@/types'
import {
  loadVault,
  saveVault,
  loadSession,
  saveSession,
  clearSession,
  unlockVault,
} from '@/services/walletService'

interface WalletState {
  vault: EncryptedVault | null
  mnemonic: string | null
  isUnlocked: boolean
  isInitialized: boolean
  isLoading: boolean
  tokens: Token[]
  nfts: NFTItem[]
  transactions: Transaction[]
  totalPortfolioUsd: number

  initWallet: () => Promise<void>
  unlockWallet: (password: string) => Promise<boolean>
  lockWallet: () => Promise<void>
  setVault: (vault: EncryptedVault) => Promise<void>
  getActiveAccount: () => WalletAccount | null
  setActiveAccount: (accountId: string) => void
  setTokens: (tokens: Token[]) => void
  setNFTs: (nfts: NFTItem[]) => void
  setTransactions: (txs: Transaction[]) => void
  setTotalPortfolioUsd: (total: number) => void
}

export const useWalletStore = create<WalletState>()((set, get) => ({
  vault: null,
  mnemonic: null,
  isUnlocked: false,
  isInitialized: false,
  isLoading: true,
  tokens: [],
  nfts: [],
  transactions: [],
  totalPortfolioUsd: 0,

  initWallet: async () => {
    set({ isLoading: true })
    try {
      const vault = await loadVault()
      const mnemonic = await loadSession()
      set({
        vault,
        mnemonic,
        isUnlocked: !!mnemonic,
        isInitialized: !!vault,
        isLoading: false,
      })
    } catch {
      set({ isLoading: false })
    }
  },

  unlockWallet: async (password: string) => {
    const { vault } = get()
    if (!vault) return false
    try {
      const mnemonic = await unlockVault(vault, password)
      await saveSession(mnemonic)
      set({ mnemonic, isUnlocked: true })
      return true
    } catch {
      return false
    }
  },

  lockWallet: async () => {
    await clearSession()
    set({ mnemonic: null, isUnlocked: false, tokens: [], nfts: [], transactions: [] })
  },

  setVault: async (vault: EncryptedVault) => {
    await saveVault(vault)
    set({ vault, isInitialized: true })
  },

  getActiveAccount: () => {
    const { vault } = get()
    if (!vault) return null
    return vault.accounts.find(a => a.id === vault.activeAccountId) ?? vault.accounts[0] ?? null
  },

  setActiveAccount: (accountId: string) => {
    const { vault } = get()
    if (!vault) return
    const updated = { ...vault, activeAccountId: accountId }
    saveVault(updated)
    set({ vault: updated, tokens: [], nfts: [], transactions: [] })
  },

  setTokens: (tokens: Token[]) => set({ tokens }),
  setNFTs: (nfts: NFTItem[]) => set({ nfts }),
  setTransactions: (txs: Transaction[]) => set({ transactions: txs }),
  setTotalPortfolioUsd: (total: number) => set({ totalPortfolioUsd: total }),
}))

import { create } from 'zustand'
import type { PageRoute, AppSettings } from '@/types'
import { STORAGE_KEYS, DEFAULT_SETTINGS } from '@/lib/constants'

interface Toast {
  id: string
  message: string
  type: 'success' | 'error' | 'info' | 'warning'
}

interface UIState {
  currentPage: PageRoute
  pageHistory: PageRoute[]
  settings: AppSettings
  toasts: Toast[]
  sendTokenAddress: string | null
  sendNetworkId: string | null

  navigateTo: (page: PageRoute) => void
  navigateBack: () => void
  loadSettings: () => Promise<void>
  saveSettings: (settings: Partial<AppSettings>) => Promise<void>
  showToast: (message: string, type?: Toast['type']) => void
  removeToast: (id: string) => void
  setSendContext: (tokenAddress: string | null, networkId: string | null) => void
}

export const useUIStore = create<UIState>()((set, get) => ({
  currentPage: 'welcome',
  pageHistory: [],
  settings: { ...DEFAULT_SETTINGS },
  toasts: [],
  sendTokenAddress: null,
  sendNetworkId: null,

  navigateTo: (page: PageRoute) => {
    const { currentPage, pageHistory } = get()
    set({
      currentPage: page,
      pageHistory: [...pageHistory, currentPage],
    })
  },

  navigateBack: () => {
    const { pageHistory } = get()
    if (pageHistory.length === 0) return
    const prev = pageHistory[pageHistory.length - 1]
    set({
      currentPage: prev,
      pageHistory: pageHistory.slice(0, -1),
    })
  },

  loadSettings: async () => {
    try {
      const result = await chrome.storage.local.get(STORAGE_KEYS.SETTINGS)
      const raw = result[STORAGE_KEYS.SETTINGS]
      if (raw) {
        const saved = JSON.parse(raw) as Partial<AppSettings>
        set({ settings: { ...DEFAULT_SETTINGS, ...saved } })
      }
    } catch {}
  },

  saveSettings: async (updates: Partial<AppSettings>) => {
    const { settings } = get()
    const updated = { ...settings, ...updates }
    await chrome.storage.local.set({ [STORAGE_KEYS.SETTINGS]: JSON.stringify(updated) })
    set({ settings: updated })
  },

  showToast: (message: string, type: Toast['type'] = 'info') => {
    const id = crypto.randomUUID()
    set(state => ({ toasts: [...state.toasts, { id, message, type }] }))
    setTimeout(() => {
      get().removeToast(id)
    }, 3000)
  },

  removeToast: (id: string) => {
    set(state => ({ toasts: state.toasts.filter(t => t.id !== id) }))
  },

  setSendContext: (tokenAddress, networkId) => {
    set({ sendTokenAddress: tokenAddress, sendNetworkId: networkId })
  },
}))

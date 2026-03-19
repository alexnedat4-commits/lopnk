import { create } from 'zustand'
import { NETWORKS, DEFAULT_NETWORK_ID, getNetworkById } from '@/lib/networks'
import { STORAGE_KEYS } from '@/lib/constants'
import type { Network } from '@/types'

interface NetworkState {
  activeNetworkId: string
  customNetworks: Network[]
  showTestnets: boolean
  allNetworks: Network[]

  init: () => Promise<void>
  setActiveNetwork: (id: string) => void
  addCustomNetwork: (network: Network) => void
  removeCustomNetwork: (id: string) => void
  getActiveNetwork: () => Network
  setShowTestnets: (show: boolean) => void
  getVisibleNetworks: () => Network[]
}

export const useNetworkStore = create<NetworkState>()((set, get) => ({
  activeNetworkId: DEFAULT_NETWORK_ID,
  customNetworks: [],
  showTestnets: false,
  allNetworks: NETWORKS,

  init: async () => {
    try {
      const result = await chrome.storage.local.get([
        STORAGE_KEYS.ACTIVE_NETWORK,
        'okx_custom_networks',
        'okx_show_testnets',
      ])
      const activeNetworkId = result[STORAGE_KEYS.ACTIVE_NETWORK] ?? DEFAULT_NETWORK_ID
      const customNetworks: Network[] = result['okx_custom_networks']
        ? JSON.parse(result['okx_custom_networks'])
        : []
      const showTestnets = result['okx_show_testnets'] ?? false
      set({
        activeNetworkId,
        customNetworks,
        showTestnets,
        allNetworks: [...NETWORKS, ...customNetworks],
      })
    } catch {}
  },

  setActiveNetwork: (id: string) => {
    chrome.storage.local.set({ [STORAGE_KEYS.ACTIVE_NETWORK]: id })
    set({ activeNetworkId: id })
  },

  addCustomNetwork: (network: Network) => {
    const { customNetworks } = get()
    const updated = [...customNetworks, network]
    chrome.storage.local.set({ 'okx_custom_networks': JSON.stringify(updated) })
    set({ customNetworks: updated, allNetworks: [...NETWORKS, ...updated] })
  },

  removeCustomNetwork: (id: string) => {
    const { customNetworks } = get()
    const updated = customNetworks.filter(n => n.id !== id)
    chrome.storage.local.set({ 'okx_custom_networks': JSON.stringify(updated) })
    set({ customNetworks: updated, allNetworks: [...NETWORKS, ...updated] })
  },

  getActiveNetwork: () => {
    const { activeNetworkId, allNetworks } = get()
    return allNetworks.find(n => n.id === activeNetworkId) ??
      getNetworkById(DEFAULT_NETWORK_ID) ??
      NETWORKS[0]
  },

  setShowTestnets: (show: boolean) => {
    chrome.storage.local.set({ 'okx_show_testnets': show })
    set({ showTestnets: show })
  },

  getVisibleNetworks: () => {
    const { allNetworks, showTestnets } = get()
    return allNetworks.filter(n => showTestnets || !n.isTestnet)
  },
}))

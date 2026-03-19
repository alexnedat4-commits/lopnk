import { useState } from 'react'
import { useNetworkStore } from '@/store/networkStore'
import { Modal } from '@/components/ui/Modal'

interface NetworkSelectorProps {
  open: boolean
  onClose: () => void
  onSelect?: (networkId: string) => void
}

export function NetworkSelector({ open, onClose, onSelect }: NetworkSelectorProps) {
  const { getVisibleNetworks, activeNetworkId, setActiveNetwork } = useNetworkStore()
  const [search, setSearch] = useState('')

  const networks = getVisibleNetworks()
  const filtered = networks.filter(n =>
    n.name.toLowerCase().includes(search.toLowerCase()) ||
    n.shortName.toLowerCase().includes(search.toLowerCase())
  )

  const grouped = {
    evm: filtered.filter(n => n.type === 'evm' && !n.isTestnet),
    other: filtered.filter(n => n.type !== 'evm'),
    testnet: filtered.filter(n => n.isTestnet),
  }

  const handleSelect = (id: string) => {
    setActiveNetwork(id)
    onSelect?.(id)
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Select Network" className="h-[75%]">
      <div className="flex flex-col gap-3">
        <div className="relative">
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search networks..."
            className="w-full bg-okx-surface2 border border-okx-border text-white placeholder-okx-text-tertiary rounded-xl px-4 py-2.5 pl-9 text-sm focus:outline-none focus:border-okx-accent"
            autoFocus
          />
          <svg className="absolute left-3 top-3 text-okx-text-secondary" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
          </svg>
        </div>

        {grouped.evm.length > 0 && (
          <NetworkGroup title="EVM Networks" networks={grouped.evm} active={activeNetworkId} onSelect={handleSelect} />
        )}
        {grouped.other.length > 0 && (
          <NetworkGroup title="Other Networks" networks={grouped.other} active={activeNetworkId} onSelect={handleSelect} />
        )}
        {grouped.testnet.length > 0 && (
          <NetworkGroup title="Testnets" networks={grouped.testnet} active={activeNetworkId} onSelect={handleSelect} />
        )}
        {filtered.length === 0 && (
          <div className="text-center text-okx-text-secondary py-8 text-sm">No networks found</div>
        )}
      </div>
    </Modal>
  )
}

function NetworkGroup({
  title,
  networks,
  active,
  onSelect,
}: {
  title: string
  networks: ReturnType<typeof useNetworkStore.getState>['allNetworks']
  active: string
  onSelect: (id: string) => void
}) {
  return (
    <div>
      <p className="text-xs font-medium text-okx-text-secondary uppercase tracking-wide mb-2">{title}</p>
      <div className="flex flex-col gap-1">
        {networks.map(network => (
          <button
            key={network.id}
            onClick={() => onSelect(network.id)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors w-full text-left ${
              active === network.id
                ? 'bg-okx-accent/15 border border-okx-accent/30'
                : 'hover:bg-okx-surface2'
            }`}
          >
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
              style={{ backgroundColor: network.iconColor }}
            >
              {network.shortName[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{network.name}</p>
              <p className="text-xs text-okx-text-secondary">{network.nativeCurrency.symbol}</p>
            </div>
            {active === network.id && (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#b0f127" strokeWidth="2.5">
                <path d="M20 6L9 17l-5-5" />
              </svg>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}

import type { Token } from '@/types'
import { formatUsd, formatPercent, formatBalance } from '@/services/priceService'
import { useUIStore } from '@/store/uiStore'
import { useNetworkStore } from '@/store/networkStore'

interface TokenItemProps {
  token: Token
  onSend?: () => void
}

export function TokenItem({ token, onSend }: TokenItemProps) {
  const { navigateTo, setSendContext } = useUIStore()
  const { setActiveNetwork } = useNetworkStore()
  const { settings } = useUIStore()

  const isPositive = token.priceChange24h >= 0

  const handleSend = () => {
    setActiveNetwork(token.networkId)
    setSendContext(token.address, token.networkId)
    navigateTo('send')
    onSend?.()
  }

  return (
    <div
      className="flex items-center gap-3 px-4 py-3.5 hover:bg-okx-surface/60 transition-colors cursor-pointer active:bg-okx-surface2 group border-b border-okx-border/20 last:border-b-0"
      onClick={handleSend}
    >
      {/* Token icon with network badge */}
      <div className="relative shrink-0">
        {token.logoUrl ? (
          <img
            src={token.logoUrl}
            alt={token.symbol}
            className="w-10 h-10 rounded-full object-cover bg-okx-surface2 ring-1 ring-okx-border"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none'
            }}
          />
        ) : (
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-okx-surface3 to-okx-surface2 flex items-center justify-center ring-1 ring-okx-border">
            <span className="text-xs font-bold text-white">{token.symbol.slice(0, 2)}</span>
          </div>
        )}
        {/* Network badge */}
        <div
          className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full border-2 border-okx-bg flex items-center justify-center"
          style={{ backgroundColor: '#1a73e8' }}
        >
          <div className="w-1.5 h-1.5 rounded-full bg-white/80" />
        </div>
      </div>

      {/* Token info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-white">{token.symbol}</span>
          <span className="text-sm font-semibold text-white tabular-nums">
            {settings.hideBalance ? '•••••' : formatBalance(token.balance)}
          </span>
        </div>
        <div className="flex items-center justify-between mt-0.5">
          <div className="flex items-center gap-2">
            <span className="text-xs text-okx-text-secondary truncate max-w-[90px]">{token.name}</span>
            {token.price > 0 && (
              <span className={`text-xs font-medium px-1 py-0.5 rounded ${
                isPositive
                  ? 'text-okx-success bg-okx-success/10'
                  : 'text-okx-error bg-okx-error/10'
              }`}>
                {isPositive ? '+' : ''}{formatPercent(token.priceChange24h)}
              </span>
            )}
          </div>
          <span className="text-xs text-okx-text-secondary tabular-nums">
            {settings.hideBalance ? '•••••' : formatUsd(token.balanceUsd)}
          </span>
        </div>
      </div>
    </div>
  )
}

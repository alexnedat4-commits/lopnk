import { useEffect, useState, useCallback } from 'react'
import { useWalletStore } from '@/store/walletStore'
import { useNetworkStore } from '@/store/networkStore'
import { useUIStore } from '@/store/uiStore'
import { getAllBalances } from '@/services/balanceService'
import { getTokenPrices, formatUsd } from '@/services/priceService'
import { NATIVE_TOKEN_IDS } from '@/lib/constants'
import { TokenItem } from '@/components/TokenItem'
import { Spinner } from '@/components/ui/Spinner'
import type { Token } from '@/types'

const QUICK_ACTIONS = [
  { id: 'send', label: 'Send', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg> },
  { id: 'receive', label: 'Receive', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg> },
  { id: 'buy', label: 'Buy', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/></svg> },
  { id: 'swap', label: 'Swap', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4"/></svg> },
]

export function Dashboard() {
  const { getActiveAccount, tokens, setTokens, totalPortfolioUsd, setTotalPortfolioUsd } = useWalletStore()
  const { getActiveNetwork } = useNetworkStore()
  const { navigateTo, settings } = useUIStore()
  const [loading, setLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [tab, setTab] = useState<'tokens' | 'defi'>('tokens')

  const account = getActiveAccount()
  const network = getActiveNetwork()

  const fetchBalances = useCallback(async (silent = false) => {
    if (!account?.address) return
    if (!silent) setLoading(true)
    else setRefreshing(true)

    try {
      const rawTokens = await getAllBalances(account.address, network)

      const coingeckoIds = rawTokens
        .map(t => {
          if (t.isNative) return NATIVE_TOKEN_IDS[network.id]
          return null
        })
        .filter(Boolean) as string[]

      const prices = await getTokenPrices(coingeckoIds)

      const enrichedTokens: Token[] = rawTokens.map(t => {
        let price = t.price
        let priceChange24h = t.priceChange24h
        if (t.isNative) {
          const cgId = NATIVE_TOKEN_IDS[network.id]
          if (cgId && prices[cgId]) {
            price = prices[cgId].price
            priceChange24h = prices[cgId].change24h
          }
        }
        const balanceNum = parseFloat(t.balance) || 0
        const balanceUsd = balanceNum * price
        return { ...t, price, priceChange24h, balanceUsd }
      })

      const total = enrichedTokens.reduce((sum, t) => sum + (t.balanceUsd || 0), 0)
      setTokens(enrichedTokens)
      setTotalPortfolioUsd(total)
    } catch {}

    setLoading(false)
    setRefreshing(false)
  }, [account?.address, network.id])

  useEffect(() => {
    fetchBalances()
    const interval = setInterval(() => fetchBalances(true), 30000)
    return () => clearInterval(interval)
  }, [fetchBalances])

  const nonZeroTokens = tokens.filter(t => parseFloat(t.balance) > 0)
  const zeroTokens = tokens.filter(t => parseFloat(t.balance) === 0)

  return (
    <div className="flex flex-col h-full overflow-y-auto bg-okx-bg">
      {/* Portfolio balance header */}
      <div className="px-4 pt-6 pb-5 flex flex-col gap-5">
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-2.5">
            <span className="text-4xl font-bold bg-gradient-to-r from-white via-white to-okx-text-secondary bg-clip-text text-transparent">
              {settings.hideBalance ? '•••••' : formatUsd(totalPortfolioUsd)}
            </span>
            {refreshing && <Spinner size="sm" />}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-okx-text-secondary">
            <div
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: network.iconColor }}
            />
            <span>{network.name}</span>
          </div>
        </div>

        {/* Quick action buttons */}
        <div className="grid grid-cols-4 gap-2.5">
          {QUICK_ACTIONS.map(action => (
            <button
              key={action.id}
              onClick={() => navigateTo(action.id as never)}
              className="flex flex-col items-center gap-2 py-3.5 bg-okx-surface rounded-2xl hover:bg-okx-surface2 transition-all active:scale-95 border border-okx-border hover:border-okx-border-light group"
            >
              <div className="w-9 h-9 rounded-xl bg-okx-surface2 group-hover:bg-okx-accent/15 flex items-center justify-center text-okx-text-secondary group-hover:text-okx-accent transition-colors">
                {action.icon}
              </div>
              <span className="text-xs font-medium text-okx-text-secondary group-hover:text-white transition-colors">{action.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tab bar */}
      <div className="flex border-b border-okx-border px-4">
        {(['tokens', 'defi'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`py-2.5 px-3 text-sm font-semibold border-b-2 transition-colors ${
              tab === t
                ? 'border-okx-accent text-white'
                : 'border-transparent text-okx-text-secondary hover:text-white'
            }`}
          >
            {t === 'tokens' ? 'Assets' : 'DeFi'}
          </button>
        ))}
        <div className="flex-1" />
        <button
          onClick={() => fetchBalances(true)}
          className="w-8 h-8 flex items-center justify-center text-okx-text-secondary hover:text-white transition-colors self-center rounded-lg hover:bg-okx-surface2"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={refreshing ? 'animate-spin' : ''}>
            <path d="M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>
          </svg>
        </button>
      </div>

      {/* Content */}
      <div className="flex-1">
        {loading ? (
          <div className="flex items-center justify-center py-14">
            <div className="flex flex-col items-center gap-3">
              <Spinner size="lg" />
              <p className="text-sm text-okx-text-secondary">Loading assets...</p>
            </div>
          </div>
        ) : tab === 'tokens' ? (
          <div>
            {nonZeroTokens.length > 0
              ? nonZeroTokens.map(token => <TokenItem key={`${token.networkId}-${token.address}`} token={token} />)
              : (
                <div className="flex flex-col items-center justify-center py-14 gap-4 px-6">
                  <div className="w-16 h-16 rounded-2xl bg-okx-surface2 border border-okx-border flex items-center justify-center">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#4a4f6a" strokeWidth="1.5">
                      <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                    </svg>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-semibold text-white">No assets found</p>
                    <p className="text-xs text-okx-text-secondary mt-1">Buy or receive crypto to get started</p>
                  </div>
                  <div className="flex gap-2 mt-1">
                    <button
                      onClick={() => navigateTo('buy')}
                      className="px-5 py-2.5 bg-gradient-accent text-white text-xs font-semibold rounded-xl shadow-accent"
                    >
                      Buy Crypto
                    </button>
                    <button
                      onClick={() => navigateTo('receive')}
                      className="px-5 py-2.5 bg-okx-surface2 text-white text-xs font-semibold rounded-xl border border-okx-border hover:bg-okx-surface3 transition-colors"
                    >
                      Receive
                    </button>
                  </div>
                </div>
              )
            }
            {zeroTokens.length > 0 && nonZeroTokens.length > 0 && (
              <div className="px-4 py-2 text-xs text-okx-text-tertiary border-t border-okx-border/30">
                {zeroTokens.length} more token(s) with zero balance hidden
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-14 gap-3">
            <div className="w-14 h-14 rounded-2xl bg-okx-surface2 border border-okx-border flex items-center justify-center">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#4a4f6a" strokeWidth="1.5">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
              </svg>
            </div>
            <p className="text-sm text-okx-text-secondary">DeFi positions coming soon</p>
          </div>
        )}
      </div>
    </div>
  )
}

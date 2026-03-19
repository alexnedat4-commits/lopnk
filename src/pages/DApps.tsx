import { useEffect, useState } from 'react'
import { getDApps } from '@/lib/supabase'
import { PageLayout } from '@/components/layout/PageLayout'
import { Spinner } from '@/components/ui/Spinner'
import type { DAppEntry } from '@/lib/supabase'

const FALLBACK_DAPPS: DAppEntry[] = [
  { id: '1', name: 'Uniswap', url: 'https://app.uniswap.org', description: 'Leading DEX for token swaps', category: 'defi', icon_url: 'https://cryptologos.cc/logos/uniswap-uni-logo.png', chains: ['ethereum', 'polygon', 'arbitrum'], verified: true, tvl: 4000000000, users_count: 5000000 },
  { id: '2', name: 'Aave', url: 'https://app.aave.com', description: 'Open source liquidity protocol', category: 'defi', icon_url: 'https://cryptologos.cc/logos/aave-aave-logo.png', chains: ['ethereum', 'polygon', 'avalanche'], verified: true, tvl: 8000000000, users_count: 1000000 },
  { id: '3', name: 'OpenSea', url: 'https://opensea.io', description: 'The largest NFT marketplace', category: 'nft', icon_url: 'https://storage.googleapis.com/opensea-static/Logomark/OpenSea-Full-Logo%20(dark).png', chains: ['ethereum', 'polygon', 'solana'], verified: true, tvl: null, users_count: 2000000 },
  { id: '4', name: 'Curve Finance', url: 'https://curve.fi', description: 'Exchange for stablecoins', category: 'defi', icon_url: 'https://cryptologos.cc/logos/curve-dao-token-crv-logo.png', chains: ['ethereum', 'polygon', 'arbitrum'], verified: true, tvl: 3000000000, users_count: 500000 },
  { id: '5', name: 'Blur', url: 'https://blur.io', description: 'NFT marketplace for pro traders', category: 'nft', icon_url: 'https://blur.io/favicon.ico', chains: ['ethereum'], verified: true, tvl: null, users_count: 300000 },
  { id: '6', name: 'dYdX', url: 'https://dydx.exchange', description: 'Decentralized perpetual trading', category: 'defi', icon_url: 'https://dydx.exchange/favicon.ico', chains: ['ethereum', 'starknet'], verified: true, tvl: 400000000, users_count: 200000 },
  { id: '7', name: 'Lido', url: 'https://lido.fi', description: 'Liquid staking for Ethereum', category: 'defi', icon_url: 'https://lido.fi/favicon.ico', chains: ['ethereum', 'solana'], verified: true, tvl: 20000000000, users_count: 800000 },
  { id: '8', name: 'Raydium', url: 'https://raydium.io', description: 'AMM on Solana blockchain', category: 'defi', icon_url: 'https://raydium.io/favicon.ico', chains: ['solana'], verified: true, tvl: 1000000000, users_count: 400000 },
  { id: '9', name: 'Axie Infinity', url: 'https://axieinfinity.com', description: 'NFT-based online video game', category: 'gaming', icon_url: 'https://axieinfinity.com/favicon.ico', chains: ['ronin'], verified: true, tvl: null, users_count: 3000000 },
  { id: '10', name: 'Lens Protocol', url: 'https://hey.xyz', description: 'Decentralized social graph', category: 'social', icon_url: 'https://hey.xyz/favicon.ico', chains: ['polygon'], verified: true, tvl: null, users_count: 100000 },
  { id: '11', name: '1inch', url: 'https://app.1inch.io', description: 'DEX aggregator for best rates', category: 'defi', icon_url: 'https://1inch.io/favicon.ico', chains: ['ethereum', 'bsc', 'polygon'], verified: true, tvl: null, users_count: 2000000 },
  { id: '12', name: 'Magic Eden', url: 'https://magiceden.io', description: 'Top Solana NFT marketplace', category: 'nft', icon_url: 'https://magiceden.io/favicon.ico', chains: ['solana', 'polygon'], verified: true, tvl: null, users_count: 500000 },
]

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'defi', label: 'DeFi' },
  { id: 'nft', label: 'NFT' },
  { id: 'gaming', label: 'Gaming' },
  { id: 'social', label: 'Social' },
]

export function DApps() {
  const [dapps, setDapps] = useState<DAppEntry[]>(FALLBACK_DAPPS)
  const [loading, setLoading] = useState(false)
  const [category, setCategory] = useState('all')
  const [search, setSearch] = useState('')

  useEffect(() => {
    setLoading(true)
    getDApps(category === 'all' ? undefined : category)
      .then(data => {
        if (data.length > 0) setDapps(data)
      })
      .finally(() => setLoading(false))
  }, [category])

  const filtered = dapps.filter(d =>
    (category === 'all' || d.category === category) &&
    (d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.description.toLowerCase().includes(search.toLowerCase()))
  )

  const openDApp = (url: string) => {
    chrome.tabs.create({ url })
  }

  const formatTVL = (tvl: number | null) => {
    if (!tvl) return null
    if (tvl >= 1e9) return `$${(tvl / 1e9).toFixed(1)}B TVL`
    if (tvl >= 1e6) return `$${(tvl / 1e6).toFixed(0)}M TVL`
    return null
  }

  return (
    <PageLayout title="Discover" showBack={false}>
      <div className="flex flex-col h-full">
        <div className="px-4 pt-3 pb-0 flex flex-col gap-3">
          {/* Search bar */}
          <div className="relative">
            <svg
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-okx-text-secondary pointer-events-none"
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8"/>
              <path d="M21 21l-4.35-4.35"/>
            </svg>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search DApps..."
              className="w-full bg-okx-surface2 border border-okx-border text-white placeholder-okx-text-tertiary rounded-xl px-4 py-2.5 pl-10 text-sm focus:outline-none focus:border-okx-accent transition-colors"
            />
          </div>

          {/* Category filter chips */}
          <div className="flex gap-1.5 overflow-x-auto pb-2 scrollbar-hide">
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  category === cat.id
                    ? 'bg-okx-accent/20 text-okx-accent border border-okx-accent/30'
                    : 'bg-okx-surface2 text-okx-text-secondary hover:text-white border border-okx-border hover:border-okx-border-light'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* DApp list */}
        <div className="flex-1 overflow-y-auto px-4 py-2">
          {loading ? (
            <div className="flex justify-center py-10">
              <Spinner size="md" />
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {filtered.map(dapp => (
                <button
                  key={dapp.id}
                  onClick={() => openDApp(dapp.url)}
                  className="flex items-center gap-3 bg-okx-surface2 hover:bg-okx-surface3 rounded-xl p-3.5 border border-okx-border hover:border-okx-border-light transition-all text-left w-full group"
                >
                  {/* DApp icon */}
                  <div className="w-11 h-11 rounded-xl overflow-hidden bg-okx-surface3 flex items-center justify-center shrink-0 border border-okx-border">
                    <img
                      src={dapp.icon_url}
                      alt={dapp.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement
                        target.style.display = 'none'
                        target.nextElementSibling?.removeAttribute('style')
                      }}
                    />
                    <span style={{ display: 'none' }} className="text-sm font-bold text-white">{dapp.name[0]}</span>
                  </div>

                  {/* DApp info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <p className="text-sm font-semibold text-white">{dapp.name}</p>
                      {dapp.verified && (
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="#3b82f6" className="shrink-0">
                          <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                      )}
                      {dapp.tvl && (
                        <span className="text-[10px] bg-okx-accent/10 text-okx-accent px-1.5 py-0.5 rounded-md font-semibold border border-okx-accent/20">
                          {formatTVL(dapp.tvl)}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-okx-text-secondary mt-0.5 truncate">{dapp.description}</p>
                    <div className="flex items-center gap-1 mt-1.5">
                      {dapp.chains.slice(0, 3).map(chain => (
                        <span key={chain} className="text-[10px] text-okx-text-tertiary bg-okx-surface3 px-1.5 py-0.5 rounded-md capitalize border border-okx-border/50">
                          {chain}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* External link icon */}
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="text-okx-text-tertiary group-hover:text-okx-text-secondary transition-colors shrink-0"
                  >
                    <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/>
                    <polyline points="15 3 21 3 21 9"/>
                    <line x1="10" y1="14" x2="21" y2="3"/>
                  </svg>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </PageLayout>
  )
}

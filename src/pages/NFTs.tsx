import { useEffect, useState } from 'react'
import { useWalletStore } from '@/store/walletStore'
import { useNetworkStore } from '@/store/networkStore'
import { getNFTs, getNFTImageUrl } from '@/services/nftService'
import { PageLayout } from '@/components/layout/PageLayout'
import { Spinner } from '@/components/ui/Spinner'
import type { NFTItem } from '@/types'

export function NFTs() {
  const { getActiveAccount, nfts, setNFTs } = useWalletStore()
  const { getActiveNetwork } = useNetworkStore()
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState<NFTItem | null>(null)

  const account = getActiveAccount()
  const network = getActiveNetwork()

  useEffect(() => {
    if (!account) return
    setLoading(true)
    getNFTs(account.address, network).then(result => {
      setNFTs(result)
      setLoading(false)
    })
  }, [account?.address, network.id])

  const grouped = nfts.reduce<Record<string, NFTItem[]>>((acc, nft) => {
    const key = nft.collectionName
    if (!acc[key]) acc[key] = []
    acc[key].push(nft)
    return acc
  }, {})

  if (selected) {
    return (
      <PageLayout title={selected.collectionName}>
        <div className="flex flex-col gap-5 px-4 py-4">
          {/* NFT image - larger, premium container */}
          <div className="rounded-2xl overflow-hidden bg-okx-surface2 border border-okx-border aspect-square shadow-card">
            {selected.imageUrl ? (
              <img
                src={getNFTImageUrl(selected)}
                alt={selected.name}
                className="w-full h-full object-cover"
                onError={(e) => { (e.target as HTMLImageElement).src = '' }}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-okx-surface3">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#4a4f6a" strokeWidth="1.5">
                  <rect x="3" y="3" width="18" height="18" rx="2"/>
                  <path d="M3 9h18M9 21V9"/>
                </svg>
              </div>
            )}
          </div>

          {/* NFT info */}
          <div>
            <h2 className="text-xl font-bold text-white">{selected.name}</h2>
            <p className="text-sm text-okx-text-secondary mt-1">{selected.collectionName}</p>
          </div>

          {selected.description && (
            <div className="bg-okx-surface2 border border-okx-border rounded-xl p-3.5">
              <p className="text-xs font-semibold text-okx-text-secondary uppercase tracking-wide mb-1.5">Description</p>
              <p className="text-sm text-white leading-relaxed">{selected.description}</p>
            </div>
          )}

          {selected.traits && selected.traits.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-okx-text-secondary uppercase tracking-wide mb-2">Properties</p>
              <div className="grid grid-cols-3 gap-2">
                {selected.traits.map((trait, i) => (
                  <div key={i} className="bg-okx-accent/8 border border-okx-accent/20 rounded-xl px-2.5 py-2.5 text-center">
                    <p className="text-[10px] text-okx-accent font-semibold uppercase tracking-wide truncate">{trait.trait_type}</p>
                    <p className="text-xs text-white font-bold truncate mt-0.5">{String(trait.value)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={() => window.open(`${network.explorerUrl}/token/${selected.contractAddress}?a=${selected.tokenId}`, '_blank')}
            className="flex items-center justify-center gap-2 text-okx-accent text-sm font-semibold bg-okx-accent/10 border border-okx-accent/20 rounded-xl py-3 hover:bg-okx-accent/15 transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/>
              <polyline points="15 3 21 3 21 9"/>
              <line x1="10" y1="14" x2="21" y2="3"/>
            </svg>
            View on Explorer
          </button>
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout title="NFTs" showBack={false}>
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="flex flex-col items-center gap-3">
            <Spinner size="lg" />
            <p className="text-sm text-okx-text-secondary">Loading NFTs...</p>
          </div>
        </div>
      ) : nfts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-4 px-6">
          <div className="w-16 h-16 bg-okx-surface2 border border-okx-border rounded-2xl flex items-center justify-center">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#4a4f6a" strokeWidth="1.5">
              <rect x="3" y="3" width="18" height="18" rx="2"/>
              <path d="M3 9h18"/>
            </svg>
          </div>
          <div className="text-center">
            <p className="text-base font-semibold text-white">No NFTs Found</p>
            <p className="text-sm text-okx-text-secondary mt-1">Your NFT collection will appear here</p>
          </div>
        </div>
      ) : (
        <div className="px-4 py-4 flex flex-col gap-6">
          {Object.entries(grouped).map(([collection, items]) => (
            <div key={collection}>
              {/* Collection header */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-1 h-4 rounded-full bg-okx-accent" />
                  <p className="text-sm font-bold text-white truncate flex-1">{collection}</p>
                </div>
                <span className="text-xs font-medium text-okx-text-secondary bg-okx-surface2 border border-okx-border rounded-lg px-2 py-0.5 ml-2">
                  {items.length}
                </span>
              </div>

              {/* NFT grid */}
              <div className="grid grid-cols-3 gap-2">
                {items.map((nft, i) => (
                  <button
                    key={i}
                    onClick={() => setSelected(nft)}
                    className="aspect-square rounded-xl overflow-hidden bg-okx-surface2 border border-okx-border hover:border-okx-border-light hover:scale-[1.03] transition-all shadow-sm"
                  >
                    {nft.imageUrl ? (
                      <img
                        src={getNFTImageUrl(nft)}
                        alt={nft.name}
                        className="w-full h-full object-cover"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-okx-surface3 gap-1">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4a4f6a" strokeWidth="1.5">
                          <rect x="3" y="3" width="18" height="18" rx="2"/>
                          <path d="M3 9h18"/>
                        </svg>
                        <span className="text-[10px] text-okx-text-tertiary font-medium">#{nft.tokenId}</span>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </PageLayout>
  )
}

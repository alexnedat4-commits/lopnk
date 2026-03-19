import { useEffect, useState } from 'react'
import { useWalletStore } from '@/store/walletStore'
import { useNetworkStore } from '@/store/networkStore'
import { getAllTransactions, formatTxDate } from '@/services/historyService'
import { PageLayout } from '@/components/layout/PageLayout'
import { Spinner } from '@/components/ui/Spinner'
import { shortAddress } from '@/lib/crypto'
import type { Transaction } from '@/types'

const TX_ICONS: Record<Transaction['type'], React.ReactNode> = {
  send: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>,
  receive: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>,
  swap: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4"/></svg>,
  approve: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 6L9 17l-5-5"/></svg>,
  contract: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>,
  nft: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/></svg>,
}

const TX_COLORS: Record<Transaction['type'], string> = {
  send: 'text-okx-error bg-okx-error/15',
  receive: 'text-okx-success bg-okx-success/15',
  swap: 'text-okx-accent bg-okx-accent/15',
  approve: 'text-okx-warning bg-okx-warning/15',
  contract: 'text-blue-400 bg-blue-400/15',
  nft: 'text-purple-400 bg-purple-400/15',
}

const STATUS_COLORS: Record<Transaction['status'], string> = {
  confirmed: 'text-okx-success',
  pending: 'text-okx-warning',
  failed: 'text-okx-error',
}

const TYPE_LABELS: Record<Transaction['type'], string> = {
  send: 'Sent',
  receive: 'Received',
  swap: 'Swap',
  approve: 'Approved',
  contract: 'Contract',
  nft: 'NFT',
}

export function History() {
  const { transactions, setTransactions, getActiveAccount } = useWalletStore()
  const { getActiveNetwork } = useNetworkStore()
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState<Transaction['type'] | 'all'>('all')

  const account = getActiveAccount()
  const network = getActiveNetwork()

  useEffect(() => {
    if (!account) return
    setLoading(true)
    getAllTransactions(account.address, network).then(txs => {
      setTransactions(txs)
      setLoading(false)
    })
  }, [account?.address, network.id])

  const filtered = filter === 'all' ? transactions : transactions.filter(tx => tx.type === filter)

  return (
    <PageLayout title="Activity" showBack={false}>
      {/* Filter pills */}
      <div className="flex gap-1.5 px-4 py-3 border-b border-okx-border overflow-x-auto scrollbar-hide">
        {(['all', 'send', 'receive', 'swap'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all capitalize ${
              filter === f
                ? 'bg-okx-accent/20 text-okx-accent border border-okx-accent/30'
                : 'text-okx-text-secondary hover:text-white bg-okx-surface2 border border-okx-border hover:border-okx-border-light'
            }`}
          >
            {f === 'all' ? 'All' : TYPE_LABELS[f]}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-14">
          <div className="flex flex-col items-center gap-3">
            <Spinner size="lg" />
            <p className="text-sm text-okx-text-secondary">Loading transactions...</p>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-14 gap-4 px-6">
          <div className="w-14 h-14 bg-okx-surface2 rounded-2xl border border-okx-border flex items-center justify-center">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#4a4f6a" strokeWidth="1.5">
              <circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>
            </svg>
          </div>
          <div className="text-center">
            <p className="text-sm font-semibold text-white">No Activity Yet</p>
            <p className="text-xs text-okx-text-secondary mt-1">Your transactions will appear here</p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col">
          {filtered.map(tx => (
            <TxItem key={tx.hash} tx={tx} explorerUrl={network.explorerUrl} />
          ))}
        </div>
      )}
    </PageLayout>
  )
}

function TxItem({ tx, explorerUrl }: { tx: Transaction; explorerUrl: string }) {
  const isOutgoing = tx.type === 'send' || tx.type === 'swap' || tx.type === 'approve'
  const sign = isOutgoing ? '-' : '+'

  return (
    <button
      onClick={() => window.open(`${explorerUrl}/tx/${tx.hash}`, '_blank')}
      className="flex items-center gap-3 px-4 py-4 hover:bg-okx-surface2/50 transition-colors border-b border-okx-border/20 last:border-b-0 w-full text-left group"
    >
      {/* Type icon in colored circle */}
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${TX_COLORS[tx.type]}`}>
        {TX_ICONS[tx.type]}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-white">{TYPE_LABELS[tx.type]}</span>
          <span className={`text-sm font-bold tabular-nums ${isOutgoing ? 'text-okx-error' : 'text-okx-success'}`}>
            {sign}{parseFloat(tx.valueFormatted).toFixed(4)} {tx.tokenSymbol}
          </span>
        </div>
        <div className="flex items-center justify-between mt-0.5">
          <span className="text-xs text-okx-text-secondary">
            {isOutgoing ? `To: ${shortAddress(tx.to, 4, 4)}` : `From: ${shortAddress(tx.from, 4, 4)}`}
          </span>
          <div className="flex items-center gap-1.5">
            <span className={`text-xs font-medium capitalize ${STATUS_COLORS[tx.status]}`}>{tx.status}</span>
            <span className="text-okx-text-tertiary text-xs">·</span>
            <span className="text-xs text-okx-text-tertiary">{formatTxDate(tx.timestamp)}</span>
          </div>
        </div>
      </div>

      <svg
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="text-okx-text-tertiary shrink-0 group-hover:text-okx-text-secondary transition-colors"
      >
        <path d="M9 18l6-6-6-6"/>
      </svg>
    </button>
  )
}

import { useState, useEffect } from 'react'
import { useWalletStore } from '@/store/walletStore'
import { useNetworkStore } from '@/store/networkStore'
import { useUIStore } from '@/store/uiStore'
import { getSwapQuote, executeSwap } from '@/services/swapService'
import { formatUsd, formatBalance } from '@/services/priceService'
import { PageLayout } from '@/components/layout/PageLayout'
import { Button } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Spinner'
import type { Token, SwapQuote } from '@/types'

export function Swap() {
  const { tokens, mnemonic, getActiveAccount } = useWalletStore()
  const { getActiveNetwork } = useNetworkStore()
  const { showToast, settings } = useUIStore()
  const [fromToken, setFromToken] = useState<Token | null>(null)
  const [toToken, setToToken] = useState<Token | null>(null)
  const [fromAmount, setFromAmount] = useState('')
  const [quote, setQuote] = useState<SwapQuote | null>(null)
  const [loading, setLoading] = useState(false)
  const [swapping, setSwapping] = useState(false)
  const [slippage, setSlippage] = useState(0.5)
  const [txHash, setTxHash] = useState('')

  const account = getActiveAccount()
  const network = getActiveNetwork()
  const nonZeroTokens = tokens.filter(t => parseFloat(t.balance) > 0)

  useEffect(() => {
    if (nonZeroTokens.length > 0) {
      setFromToken(nonZeroTokens[0])
      setToToken(nonZeroTokens[1] ?? null)
    }
  }, [tokens])

  const fetchQuote = async () => {
    if (!fromToken || !toToken || !fromAmount || parseFloat(fromAmount) <= 0) return
    setLoading(true)
    setQuote(null)
    const q = await getSwapQuote(fromToken, toToken, fromAmount, network, slippage)
    setQuote(q)
    setLoading(false)
  }

  useEffect(() => {
    const t = setTimeout(fetchQuote, 800)
    return () => clearTimeout(t)
  }, [fromToken, toToken, fromAmount, slippage])

  const swapTokens = () => {
    setFromToken(toToken)
    setToToken(fromToken)
    setFromAmount(quote?.toAmountFormatted ?? '')
    setQuote(null)
  }

  const handleSwap = async () => {
    if (!quote || !mnemonic || !account) return
    setSwapping(true)
    const result = await executeSwap(quote, mnemonic, account.index, network)
    if (result.success) {
      setTxHash(result.hash)
      showToast('Swap submitted!', 'success')
    } else {
      showToast(result.error ?? 'Swap failed', 'error')
    }
    setSwapping(false)
  }

  if (txHash) {
    return (
      <PageLayout title="Swap Complete">
        <div className="flex flex-col items-center justify-center h-full gap-6 px-5 animate-fade-in">
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-okx-success/15 border border-okx-success/30 flex items-center justify-center">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2">
                <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
                <polyline points="22 4 12 14.01 9 11.01"/>
              </svg>
            </div>
            <div className="absolute -inset-2 rounded-full bg-okx-success/8 blur-md -z-10" />
          </div>
          <div className="text-center">
            <p className="text-xl font-bold text-white">Swap Submitted!</p>
            <p className="text-sm text-okx-text-secondary mt-1.5">Your swap transaction is being processed</p>
          </div>
          <Button variant="primary" size="lg" fullWidth onClick={() => { setTxHash(''); setFromAmount(''); setQuote(null) }}>
            Swap Again
          </Button>
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout title="Swap">
      <div className="flex flex-col gap-3 px-4 py-4">
        {/* Swap cards container */}
        <div className="relative">
          {/* From card */}
          <div className="bg-okx-surface2 rounded-2xl p-4 border border-okx-border focus-within:border-okx-accent transition-colors">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-okx-text-secondary">From</span>
              <span className="text-xs text-okx-text-secondary">
                Balance: {formatBalance(fromToken?.balance ?? '0')} {fromToken?.symbol}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="number"
                value={fromAmount}
                onChange={e => setFromAmount(e.target.value)}
                placeholder="0.0"
                className="flex-1 bg-transparent text-2xl font-bold text-white placeholder-okx-text-tertiary focus:outline-none"
              />
              <TokenButton token={fromToken} tokens={nonZeroTokens} onSelect={t => { setFromToken(t); setQuote(null) }} />
            </div>
            {fromAmount && fromToken && (
              <p className="text-xs text-okx-text-secondary mt-1.5">
                <span className="text-okx-text-tertiary">~</span> {formatUsd(parseFloat(fromAmount) * (fromToken.price ?? 0))}
              </p>
            )}
          </div>

          {/* Swap direction button - centered between cards */}
          <div className="relative h-3 z-10">
            <button
              onClick={swapTokens}
              className="absolute left-1/2 -translate-x-1/2 top-0 -translate-y-1/2 w-9 h-9 bg-okx-surface3 border-2 border-okx-bg rounded-xl flex items-center justify-center hover:bg-okx-accent hover:border-okx-accent transition-all group shadow-card"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-okx-text-secondary group-hover:text-white transition-colors">
                <path d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4"/>
              </svg>
            </button>
          </div>

          {/* To card */}
          <div className="bg-okx-surface2 rounded-2xl p-4 border border-okx-border mt-0">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-okx-text-secondary">To (estimated)</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex-1">
                {loading ? (
                  <div className="flex items-center gap-2">
                    <Spinner size="sm" />
                    <span className="text-okx-text-secondary text-sm">Getting quote...</span>
                  </div>
                ) : (
                  <p className="text-2xl font-bold text-white">
                    {quote ? quote.toAmountFormatted : '0.0'}
                  </p>
                )}
                {quote && toToken && (
                  <p className="text-xs text-okx-text-secondary mt-1.5">
                    <span className="text-okx-text-tertiary">~</span> {formatUsd(parseFloat(quote.toAmountFormatted) * (toToken.price ?? 0))}
                  </p>
                )}
              </div>
              <TokenButton token={toToken} tokens={tokens} onSelect={t => { setToToken(t); setQuote(null) }} />
            </div>
          </div>
        </div>

        {/* Quote details card */}
        {quote && (
          <div className="bg-okx-surface2 rounded-xl px-4 py-3.5 border border-okx-border flex flex-col gap-2.5">
            <div className="flex justify-between text-sm">
              <span className="text-okx-text-secondary">Rate</span>
              <span className="text-white font-medium">1 {fromToken?.symbol} = {parseFloat(quote.price).toFixed(4)} {toToken?.symbol}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-okx-text-secondary">Price Impact</span>
              <span className={`font-medium ${quote.priceImpact > 3 ? 'text-okx-warning' : 'text-okx-success'}`}>
                {quote.priceImpact.toFixed(2)}%
              </span>
            </div>
            <div className="flex justify-between text-sm items-center">
              <span className="text-okx-text-secondary">Slippage</span>
              <div className="flex items-center gap-1">
                {[0.1, 0.5, 1].map(s => (
                  <button
                    key={s}
                    onClick={() => setSlippage(s)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                      slippage === s
                        ? 'bg-okx-accent/20 text-okx-accent border border-okx-accent/30'
                        : 'text-okx-text-secondary hover:text-white bg-okx-surface3'
                    }`}
                  >
                    {s}%
                  </button>
                ))}
              </div>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-okx-text-secondary">Est. Gas</span>
              <span className="text-white font-medium">{parseInt(quote.gasEstimate).toLocaleString()} units</span>
            </div>
          </div>
        )}

        <Button
          variant="primary"
          size="lg"
          fullWidth
          disabled={!quote || !fromAmount || loading}
          loading={swapping}
          onClick={handleSwap}
        >
          {loading ? 'Getting Quote...' : quote ? 'Swap' : 'Enter Amount'}
        </Button>
      </div>
    </PageLayout>
  )
}

function TokenButton({ token, tokens, onSelect }: {
  token: Token | null
  tokens: Token[]
  onSelect: (t: Token) => void
}) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 bg-okx-surface3 border border-okx-border rounded-xl px-3 py-2 hover:bg-okx-border transition-colors shrink-0"
      >
        {token?.logoUrl ? (
          <img src={token.logoUrl} className="w-5 h-5 rounded-full" alt="" />
        ) : (
          <div className="w-5 h-5 rounded-full bg-gradient-accent flex items-center justify-center">
            <span className="text-white text-[9px] font-black">{token?.symbol[0] ?? '?'}</span>
          </div>
        )}
        <span className="text-sm font-semibold text-white">{token?.symbol ?? 'Select'}</span>
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-okx-text-secondary">
          <path d="M6 9l6 6 6-6"/>
        </svg>
      </button>

      {open && (
        <div className="absolute inset-0 z-50 bg-okx-bg flex flex-col animate-slide-up">
          <div className="flex items-center justify-between px-4 h-14 border-b border-okx-border shrink-0">
            <h3 className="text-base font-semibold text-white">Select Token</h3>
            <button
              onClick={() => setOpen(false)}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-okx-surface2 transition-colors text-okx-text-secondary hover:text-white"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12"/>
              </svg>
            </button>
          </div>
          <div className="overflow-y-auto flex-1">
            {tokens.map(t => (
              <button
                key={`${t.networkId}-${t.address}`}
                onClick={() => { onSelect(t); setOpen(false) }}
                className="flex items-center gap-3 px-4 py-3.5 w-full hover:bg-okx-surface2 transition-colors border-b border-okx-border/20 last:border-b-0"
              >
                {t.logoUrl
                  ? <img src={t.logoUrl} className="w-10 h-10 rounded-full ring-1 ring-okx-border" alt="" />
                  : <div className="w-10 h-10 rounded-full bg-gradient-to-br from-okx-surface3 to-okx-surface2 flex items-center justify-center ring-1 ring-okx-border"><span className="text-xs font-bold text-white">{t.symbol[0]}</span></div>
                }
                <div className="flex-1 text-left">
                  <p className="text-sm font-bold text-white">{t.symbol}</p>
                  <p className="text-xs text-okx-text-secondary">{t.name}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-white">{formatBalance(t.balance)}</p>
                  <p className="text-xs text-okx-text-secondary">{formatUsd(t.balanceUsd)}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  )
}

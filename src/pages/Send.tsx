import { useState, useEffect } from 'react'
import { useWalletStore } from '@/store/walletStore'
import { useNetworkStore } from '@/store/networkStore'
import { useUIStore } from '@/store/uiStore'
import { sendETH, sendERC20 } from '@/services/swapService'
import { estimateGas } from '@/services/balanceService'
import { isValidEthAddress, shortAddress } from '@/lib/crypto'
import { formatUsd, formatBalance } from '@/services/priceService'
import { PageLayout } from '@/components/layout/PageLayout'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import type { Token } from '@/types'

export function Send() {
  const { tokens, mnemonic, getActiveAccount } = useWalletStore()
  const { getActiveNetwork } = useNetworkStore()
  const { sendTokenAddress, navigateTo, showToast, settings } = useUIStore()
  const [selectedToken, setSelectedToken] = useState<Token | null>(null)
  const [toAddress, setToAddress] = useState('')
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(false)
  const [gasEstimate, setGasEstimate] = useState<{ eth: string; usd: number } | null>(null)
  const [showConfirm, setShowConfirm] = useState(false)
  const [txHash, setTxHash] = useState('')

  const account = getActiveAccount()
  const network = getActiveNetwork()

  useEffect(() => {
    if (tokens.length > 0) {
      const tokenToSelect = sendTokenAddress
        ? tokens.find(t => t.address === sendTokenAddress)
        : tokens.find(t => t.isNative) ?? tokens[0]
      setSelectedToken(tokenToSelect ?? null)
    }
  }, [tokens, sendTokenAddress])

  const maxBalance = selectedToken ? parseFloat(selectedToken.balance) : 0
  const amountNum = parseFloat(amount) || 0
  const amountUsd = amountNum * (selectedToken?.price ?? 0)
  const isValid = isValidEthAddress(toAddress) && amountNum > 0 && amountNum <= maxBalance

  const setMaxAmount = () => {
    if (selectedToken) {
      const max = selectedToken.isNative
        ? Math.max(0, maxBalance - 0.002).toFixed(6)
        : formatBalance(selectedToken.balance, 6)
      setAmount(max)
    }
  }

  const estimateTransactionGas = async () => {
    if (!account || !isValid || !selectedToken) return
    try {
      const est = await estimateGas(account.address, toAddress, selectedToken.isNative ? amount : '0', '0x', network)
      const ethFee = parseFloat(est.totalFeeEth)
      setGasEstimate({ eth: est.totalFeeEth, usd: ethFee * (selectedToken?.price ?? 0) })
    } catch {}
  }

  useEffect(() => {
    if (isValid) estimateTransactionGas()
  }, [toAddress, amount, selectedToken])

  const handleSend = async () => {
    if (!mnemonic || !account || !selectedToken) return
    setLoading(true)
    try {
      let result: { hash: string; success: boolean; error?: string }
      if (selectedToken.isNative) {
        result = await sendETH(toAddress, amount, mnemonic, account.index, network, settings.gasSpeed)
      } else {
        result = await sendERC20(selectedToken.address, toAddress, amount, selectedToken.decimals, mnemonic, account.index, network)
      }
      if (result.success) {
        setTxHash(result.hash)
        showToast('Transaction sent!', 'success')
        setShowConfirm(false)
      } else {
        showToast(result.error ?? 'Transaction failed', 'error')
        setShowConfirm(false)
      }
    } catch (e) {
      showToast('Transaction failed', 'error')
      setShowConfirm(false)
    } finally {
      setLoading(false)
    }
  }

  if (txHash) {
    return (
      <PageLayout title="Transaction Sent">
        <div className="flex flex-col items-center justify-center h-full gap-6 px-5 animate-fade-in">
          {/* Success icon */}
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
            <p className="text-xl font-bold text-white">Transaction Sent!</p>
            <p className="text-sm text-okx-text-secondary mt-1.5">Your transaction has been broadcast to the network</p>
            <div className="mt-4 bg-okx-surface2 border border-okx-border rounded-2xl px-4 py-3">
              <p className="text-xs text-okx-text-secondary mb-1">Transaction Hash</p>
              <p className="text-xs font-mono text-white break-all">{shortAddress(txHash, 12, 12)}</p>
            </div>
          </div>

          <div className="flex gap-3 w-full">
            <Button variant="outline" size="md" fullWidth onClick={() => window.open(`${network.explorerUrl}/tx/${txHash}`, '_blank')}>
              View on Explorer
            </Button>
            <Button variant="primary" size="md" fullWidth onClick={() => navigateTo('dashboard')}>
              Done
            </Button>
          </div>
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout title="Send">
      <div className="flex flex-col gap-3 px-4 py-4">
        {/* To address card */}
        <div className="bg-okx-surface2 rounded-2xl p-4 border border-okx-border focus-within:border-okx-accent transition-colors">
          <p className="text-xs font-medium text-okx-text-secondary mb-2">To Address</p>
          <div className="flex items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-okx-text-tertiary shrink-0">
              <rect x="2" y="3" width="20" height="14" rx="2"/>
              <path d="M8 21h8M12 17v4"/>
            </svg>
            <input
              value={toAddress}
              onChange={e => setToAddress(e.target.value)}
              placeholder="Enter address (0x...)"
              className="flex-1 bg-transparent text-white text-sm placeholder-okx-text-tertiary focus:outline-none font-mono"
            />
          </div>
          {toAddress && !isValidEthAddress(toAddress) && (
            <p className="text-xs text-okx-error mt-2 flex items-center gap-1">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              Invalid address format
            </p>
          )}
        </div>

        {/* Amount card */}
        <div className="bg-okx-surface2 rounded-2xl p-4 border border-okx-border focus-within:border-okx-accent transition-colors">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-medium text-okx-text-secondary">Amount</p>
            {selectedToken && (
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-okx-text-secondary">
                  Balance: {formatBalance(selectedToken.balance)} {selectedToken.symbol}
                </span>
                <button
                  onClick={setMaxAmount}
                  className="text-xs text-okx-accent font-semibold bg-okx-accent/10 px-2 py-0.5 rounded-lg hover:bg-okx-accent/20 transition-colors"
                >
                  MAX
                </button>
              </div>
            )}
          </div>
          <div className="flex items-center gap-3">
            <input
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              placeholder="0.0"
              className="flex-1 bg-transparent text-2xl font-bold text-white placeholder-okx-text-tertiary focus:outline-none"
            />
            {/* Token picker button */}
            <button
              className="flex items-center gap-2 bg-okx-surface3 hover:bg-okx-border rounded-xl px-3 py-2 transition-colors shrink-0 border border-okx-border"
              onClick={() => {}}
            >
              {selectedToken?.logoUrl ? (
                <img src={selectedToken.logoUrl} className="w-5 h-5 rounded-full" alt="" />
              ) : (
                <div className="w-5 h-5 rounded-full bg-gradient-accent flex items-center justify-center">
                  <span className="text-white text-[9px] font-black">{selectedToken?.symbol[0]}</span>
                </div>
              )}
              <span className="text-sm font-semibold text-white">{selectedToken?.symbol ?? 'ETH'}</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-okx-text-secondary">
                <path d="M6 9l6 6 6-6"/>
              </svg>
            </button>
          </div>
          {amount && (
            <p className="text-xs text-okx-text-secondary mt-2">
              <span className="text-okx-text-tertiary">~</span> {formatUsd(amountUsd)}
            </p>
          )}
          {amountNum > maxBalance && (
            <p className="text-xs text-okx-error mt-2 flex items-center gap-1">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              Insufficient balance
            </p>
          )}
        </div>

        {/* Gas fee card */}
        {gasEstimate && (
          <div className="bg-okx-surface2 rounded-xl px-4 py-3 border border-okx-border">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-okx-text-secondary">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                </svg>
                Network Fee
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-white">{parseFloat(gasEstimate.eth).toFixed(6)} {network.nativeCurrency.symbol}</p>
                <p className="text-xs text-okx-text-secondary">{formatUsd(gasEstimate.usd)}</p>
              </div>
            </div>
          </div>
        )}

        <Button
          variant="primary"
          size="lg"
          fullWidth
          disabled={!isValid}
          onClick={() => setShowConfirm(true)}
        >
          Continue
        </Button>
      </div>

      <Modal open={showConfirm} onClose={() => setShowConfirm(false)} title="Confirm Transaction">
        <div className="flex flex-col gap-4">
          {/* From -> To visualization */}
          <div className="bg-okx-surface2 rounded-2xl p-4 border border-okx-border">
            <div className="flex items-center gap-3">
              <div className="flex-1 text-center">
                <p className="text-[10px] text-okx-text-tertiary uppercase font-medium mb-1">From</p>
                <p className="text-xs font-mono text-white bg-okx-surface3 px-2 py-1.5 rounded-lg truncate">{shortAddress(account?.address ?? '')}</p>
              </div>
              <div className="flex flex-col items-center gap-1 shrink-0">
                <div className="w-8 h-8 rounded-full bg-okx-accent/15 flex items-center justify-center">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2">
                    <path d="M5 12h14M12 5l7 7-7 7"/>
                  </svg>
                </div>
              </div>
              <div className="flex-1 text-center">
                <p className="text-[10px] text-okx-text-tertiary uppercase font-medium mb-1">To</p>
                <p className="text-xs font-mono text-white bg-okx-surface3 px-2 py-1.5 rounded-lg truncate">{shortAddress(toAddress)}</p>
              </div>
            </div>

            <div className="text-center mt-4 pt-4 border-t border-okx-border">
              <p className="text-2xl font-bold text-white">{amount} {selectedToken?.symbol}</p>
              <p className="text-sm text-okx-text-secondary mt-1">{formatUsd(amountUsd)}</p>
            </div>
          </div>

          {/* Gas fee row */}
          {gasEstimate && (
            <div className="flex items-center justify-between px-1">
              <span className="text-sm text-okx-text-secondary">Network Fee</span>
              <span className="text-sm font-medium text-white">{parseFloat(gasEstimate.eth).toFixed(6)} {network.nativeCurrency.symbol}</span>
            </div>
          )}

          <div className="flex gap-3">
            <Button variant="outline" size="md" fullWidth onClick={() => setShowConfirm(false)}>Cancel</Button>
            <Button variant="primary" size="md" fullWidth loading={loading} onClick={handleSend}>Send</Button>
          </div>
        </div>
      </Modal>
    </PageLayout>
  )
}

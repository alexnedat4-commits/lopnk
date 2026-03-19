import { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { useWalletStore } from '@/store/walletStore'
import { useNetworkStore } from '@/store/networkStore'
import { useUIStore } from '@/store/uiStore'
import { PageLayout } from '@/components/layout/PageLayout'
import { NetworkSelector } from '@/components/NetworkSelector'
import { shortAddress } from '@/lib/crypto'

export function Receive() {
  const { getActiveAccount } = useWalletStore()
  const { getActiveNetwork } = useNetworkStore()
  const { showToast } = useUIStore()
  const [showNetworkSelect, setShowNetworkSelect] = useState(false)

  const account = getActiveAccount()
  const network = getActiveNetwork()
  const address = account?.address ?? ''

  const copyAddress = async () => {
    await navigator.clipboard.writeText(address)
    showToast('Address copied to clipboard!', 'success')
  }

  return (
    <PageLayout title="Receive">
      <div className="flex flex-col items-center gap-5 px-4 py-5">
        {/* Network selector */}
        <div
          className="bg-okx-surface2 border border-okx-border rounded-xl px-4 py-3 flex items-center gap-2.5 cursor-pointer hover:bg-okx-surface3 transition-colors w-full"
          onClick={() => setShowNetworkSelect(true)}
        >
          <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: network.iconColor }} />
          <span className="text-sm font-medium text-white flex-1">{network.name}</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-okx-text-secondary">
            <path d="M6 9l6 6 6-6"/>
          </svg>
        </div>

        {/* QR code with premium container */}
        <div className="flex flex-col items-center gap-3">
          <div className="bg-white p-5 rounded-3xl shadow-card border-4 border-white/90">
            <QRCodeSVG
              value={address}
              size={180}
              level="H"
              includeMargin={false}
              fgColor="#0a0a0f"
              bgColor="#ffffff"
            />
          </div>
          <p className="text-xs text-okx-text-secondary font-medium">{network.name} Network</p>
        </div>

        {/* Address display */}
        <div className="w-full">
          <p className="text-xs text-okx-text-secondary text-center mb-2 font-medium">
            Your {network.nativeCurrency.symbol} Address
          </p>
          <div
            onClick={copyAddress}
            className="bg-okx-surface2 border border-okx-border rounded-2xl px-4 py-3.5 flex items-center gap-3 cursor-pointer hover:bg-okx-surface3 hover:border-okx-border-light transition-all group"
          >
            <p className="flex-1 text-sm font-mono text-white text-center break-all">
              {shortAddress(address, 10, 10)}
            </p>
            <div className="text-okx-text-tertiary group-hover:text-okx-accent transition-colors shrink-0">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="9" y="9" width="13" height="13" rx="2"/>
                <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
              </svg>
            </div>
          </div>
        </div>

        {/* Copy address button */}
        <button
          onClick={copyAddress}
          className="flex items-center gap-2 bg-gradient-accent text-white font-semibold text-sm px-7 py-3 rounded-xl hover:opacity-90 transition-opacity shadow-accent"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <rect x="9" y="9" width="13" height="13" rx="2"/>
            <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
          </svg>
          Copy Address
        </button>

        {/* Warning card */}
        <div className="bg-okx-warning/8 border border-okx-warning/20 rounded-2xl p-4 w-full">
          <div className="flex items-start gap-2.5">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" className="shrink-0 mt-0.5">
              <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
              <line x1="12" y1="9" x2="12" y2="13"/>
              <line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
            <p className="text-xs text-okx-text-secondary leading-relaxed">
              Only send <span className="text-white font-medium">{network.nativeCurrency.symbol}</span> and compatible tokens on{' '}
              <span className="text-white font-medium">{network.name}</span> to this address.
              Sending other assets may result in permanent loss.
            </p>
          </div>
        </div>
      </div>

      <NetworkSelector open={showNetworkSelect} onClose={() => setShowNetworkSelect(false)} />
    </PageLayout>
  )
}

import { useWalletStore } from '@/store/walletStore'
import { useNetworkStore } from '@/store/networkStore'
import { useUIStore } from '@/store/uiStore'
import { shortAddress } from '@/lib/crypto'
import { useState } from 'react'
import { NetworkSelector } from '@/components/NetworkSelector'
import { AccountSelector } from '@/components/AccountSelector'

export function Header() {
  const { getActiveAccount } = useWalletStore()
  const { getActiveNetwork } = useNetworkStore()
  const { navigateTo } = useUIStore()
  const [showNetworks, setShowNetworks] = useState(false)
  const [showAccounts, setShowAccounts] = useState(false)
  const [copied, setCopied] = useState(false)

  const account = getActiveAccount()
  const network = getActiveNetwork()

  const copyAddress = async () => {
    if (!account?.address) return
    await navigator.clipboard.writeText(account.address)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <>
      <header className="flex items-center justify-between px-4 h-14 border-b border-okx-border bg-okx-bg shrink-0">
        {/* Account section */}
        <button
          onClick={() => setShowAccounts(true)}
          className="flex items-center gap-2.5 px-2 py-1.5 rounded-xl hover:bg-okx-surface2 transition-colors min-w-0 group"
        >
          {/* Avatar with gradient */}
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-okx-accent via-blue-400 to-purple-500 flex items-center justify-center shrink-0 shadow-sm">
            <span className="text-white text-xs font-black select-none">
              {account?.name?.[0]?.toUpperCase() ?? 'A'}
            </span>
          </div>

          <div className="min-w-0">
            {/* Account name row */}
            <div className="flex items-center gap-1">
              <span className="text-sm font-semibold text-white truncate max-w-[72px]">
                {account?.name ?? 'Account 1'}
              </span>
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                className="text-okx-text-tertiary shrink-0 group-hover:text-okx-text-secondary transition-colors"
              >
                <path d="M6 9l6 6 6-6"/>
              </svg>
            </div>

            {/* Address + copy row */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-okx-text-secondary font-mono tracking-wide">
                {shortAddress(account?.address ?? '', 4, 4)}
              </span>
              <button
                onClick={(e) => { e.stopPropagation(); copyAddress() }}
                className={`transition-colors ${copied ? 'text-okx-success' : 'text-okx-text-tertiary hover:text-okx-accent'}`}
              >
                {copied ? (
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M20 6L9 17l-5-5"/>
                  </svg>
                ) : (
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                    <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
                  </svg>
                )}
              </button>
            </div>
          </div>
        </button>

        {/* Right side: network + settings */}
        <div className="flex items-center gap-2">
          {/* Network pill */}
          <button
            onClick={() => setShowNetworks(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 bg-okx-surface2 rounded-xl hover:bg-okx-surface3 transition-colors border border-okx-border group"
          >
            <div
              className="w-2 h-2 rounded-full shrink-0 shadow-sm"
              style={{ backgroundColor: network.iconColor }}
            />
            <span className="text-xs font-medium text-white">{network.shortName}</span>
            <svg
              width="10"
              height="10"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              className="text-okx-text-tertiary group-hover:text-okx-text-secondary transition-colors"
            >
              <path d="M6 9l6 6 6-6"/>
            </svg>
          </button>

          {/* Settings icon button */}
          <button
            onClick={() => navigateTo('settings')}
            className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-okx-surface2 transition-colors text-okx-text-secondary hover:text-white"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3"/>
              <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
            </svg>
          </button>
        </div>
      </header>

      <NetworkSelector open={showNetworks} onClose={() => setShowNetworks(false)} />
      <AccountSelector open={showAccounts} onClose={() => setShowAccounts(false)} />
    </>
  )
}

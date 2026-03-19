import { useWalletStore } from '@/store/walletStore'
import { useUIStore } from '@/store/uiStore'
import { PageLayout } from '@/components/layout/PageLayout'

const SETTINGS_ITEMS = [
  {
    section: 'Wallet',
    items: [
      { id: 'settings-accounts', label: 'Accounts', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>, desc: 'Manage your accounts' },
      { id: 'settings-address-book', label: 'Address Book', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>, desc: 'Saved contacts' },
    ],
  },
  {
    section: 'Security',
    items: [
      { id: 'settings-security', label: 'Security', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>, desc: 'Password & backup' },
    ],
  },
  {
    section: 'Preferences',
    items: [
      { id: 'settings-networks', label: 'Networks', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 010 20M12 2a15 15 0 000 20"/></svg>, desc: 'Manage networks' },
      { id: 'settings-preferences', label: 'Preferences', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>, desc: 'Currency, language & display' },
    ],
  },
]

export function Settings() {
  const { lockWallet } = useWalletStore()
  const { navigateTo, showToast } = useUIStore()

  const handleLock = async () => {
    await lockWallet()
    navigateTo('unlock')
    showToast('Wallet locked', 'info')
  }

  return (
    <PageLayout title="Settings" showBack={false}>
      <div className="flex flex-col gap-2 px-4 py-4">
        {SETTINGS_ITEMS.map(section => (
          <div key={section.section} className="mb-1">
            {/* Section header */}
            <p className="text-[11px] font-semibold text-okx-text-tertiary uppercase tracking-widest mb-2 px-1">
              {section.section}
            </p>

            {/* Section items */}
            <div className="bg-okx-surface2 rounded-2xl border border-okx-border overflow-hidden">
              {section.items.map((item, idx) => (
                <button
                  key={item.id}
                  onClick={() => navigateTo(item.id as never)}
                  className={`flex items-center gap-3 px-4 py-3.5 w-full hover:bg-okx-surface3 transition-colors text-left group ${
                    idx < section.items.length - 1 ? 'border-b border-okx-border' : ''
                  }`}
                >
                  <div className="w-8 h-8 bg-okx-surface3 rounded-xl flex items-center justify-center text-okx-text-secondary shrink-0 group-hover:text-okx-accent group-hover:bg-okx-accent/10 transition-colors">
                    {item.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white">{item.label}</p>
                    <p className="text-xs text-okx-text-secondary">{item.desc}</p>
                  </div>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="text-okx-text-tertiary group-hover:text-okx-text-secondary transition-colors shrink-0"
                  >
                    <path d="M9 18l6-6-6-6"/>
                  </svg>
                </button>
              ))}
            </div>
          </div>
        ))}

        {/* Lock wallet button */}
        <div className="mt-2">
          <button
            onClick={handleLock}
            className="flex items-center gap-3 px-4 py-3.5 w-full bg-okx-error/8 rounded-2xl border border-okx-error/20 hover:bg-okx-error/15 hover:border-okx-error/30 transition-all text-left group"
          >
            <div className="w-8 h-8 bg-okx-error/15 rounded-xl flex items-center justify-center text-okx-error shrink-0">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <path d="M7 11V7a5 5 0 0110 0v4"/>
              </svg>
            </div>
            <p className="text-sm font-semibold text-okx-error flex-1">Lock Wallet</p>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="text-okx-error/50 shrink-0"
            >
              <path d="M9 18l6-6-6-6"/>
            </svg>
          </button>
        </div>

        <p className="text-center text-xs text-okx-text-tertiary mt-4 pb-2">
          OKX Wallet v1.0.0
        </p>
      </div>
    </PageLayout>
  )
}

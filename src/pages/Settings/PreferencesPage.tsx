import { useUIStore } from '@/store/uiStore'
import { useNetworkStore } from '@/store/networkStore'
import { PageLayout } from '@/components/layout/PageLayout'

const CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'CNY', 'KRW', 'BRL', 'CAD', 'AUD', 'INR']
const AUTO_LOCK = [5, 15, 30, 60]

export function PreferencesPage() {
  const { settings, saveSettings } = useUIStore()
  const { showTestnets, setShowTestnets } = useNetworkStore()

  return (
    <PageLayout title="Preferences">
      <div className="flex flex-col gap-4 px-4 py-4">
        <div>
          <p className="text-xs text-okx-text-secondary uppercase tracking-wide mb-2 px-1">Currency</p>
          <div className="grid grid-cols-4 gap-1.5 bg-okx-surface2 rounded-2xl p-3 border border-okx-border">
            {CURRENCIES.map(c => (
              <button
                key={c}
                onClick={() => saveSettings({ currency: c })}
                className={`py-2 rounded-xl text-xs font-medium transition-all ${
                  settings.currency === c ? 'bg-okx-accent text-black' : 'text-okx-text-secondary hover:text-white'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs text-okx-text-secondary uppercase tracking-wide mb-2 px-1">Auto-Lock</p>
          <div className="bg-okx-surface2 rounded-2xl border border-okx-border overflow-hidden">
            {AUTO_LOCK.map((mins, idx) => (
              <button
                key={mins}
                onClick={() => saveSettings({ autoLockMinutes: mins })}
                className={`flex items-center justify-between px-4 py-3.5 w-full hover:bg-okx-surface3 transition-colors ${
                  idx < AUTO_LOCK.length - 1 ? 'border-b border-okx-border' : ''
                }`}
              >
                <span className="text-sm text-white">{mins} minutes</span>
                {settings.autoLockMinutes === mins && (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#b0f127" strokeWidth="2.5">
                    <path d="M20 6L9 17l-5-5"/>
                  </svg>
                )}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs text-okx-text-secondary uppercase tracking-wide mb-2 px-1">Default Gas Speed</p>
          <div className="flex gap-2">
            {(['slow', 'standard', 'fast'] as const).map(speed => (
              <button
                key={speed}
                onClick={() => saveSettings({ gasSpeed: speed })}
                className={`flex-1 py-3 rounded-xl text-sm font-medium capitalize transition-all border ${
                  settings.gasSpeed === speed
                    ? 'bg-okx-accent text-black border-okx-accent'
                    : 'text-okx-text-secondary border-okx-border hover:border-okx-text-secondary'
                }`}
              >
                {speed}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-okx-surface2 rounded-2xl border border-okx-border overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-okx-border">
            <div>
              <p className="text-sm font-medium text-white">Hide Balance</p>
              <p className="text-xs text-okx-text-secondary">Show asterisks instead of amounts</p>
            </div>
            <Toggle
              checked={settings.hideBalance}
              onChange={v => saveSettings({ hideBalance: v })}
            />
          </div>
          <div className="flex items-center justify-between px-4 py-3.5">
            <div>
              <p className="text-sm font-medium text-white">Show Testnets</p>
              <p className="text-xs text-okx-text-secondary">Display test networks</p>
            </div>
            <Toggle
              checked={showTestnets}
              onChange={v => setShowTestnets(v)}
            />
          </div>
        </div>
      </div>
    </PageLayout>
  )
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`relative w-11 h-6 rounded-full transition-colors ${checked ? 'bg-okx-accent' : 'bg-okx-surface3'}`}
    >
      <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
  )
}

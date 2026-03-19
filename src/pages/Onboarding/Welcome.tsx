import { useUIStore } from '@/store/uiStore'
import { Button } from '@/components/ui/Button'

export function Welcome() {
  const { navigateTo } = useUIStore()

  return (
    <div className="flex flex-col h-full bg-okx-bg bg-mesh relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full bg-okx-accent/5 blur-3xl" />
        <div className="absolute bottom-20 right-0 w-48 h-48 rounded-full bg-blue-600/5 blur-3xl" />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6 gap-8 relative z-10 animate-fade-in">
        <div className="flex flex-col items-center gap-5">
          <div className="relative">
            <div className="w-20 h-20 rounded-3xl bg-gradient-accent flex items-center justify-center glow-accent shadow-accent">
              <svg width="36" height="36" viewBox="0 0 40 40" fill="none">
                <path d="M20 6L8 13v14l12 7 12-7V13L20 6z" fill="white" fillOpacity="0.15" stroke="white" strokeWidth="1.5"/>
                <path d="M20 6L8 13l12 7 12-7L20 6z" fill="white" fillOpacity="0.9"/>
                <path d="M8 13v14l12 7V20L8 13z" fill="white" fillOpacity="0.6"/>
                <path d="M32 13v14l-12 7V20l12-7z" fill="white" fillOpacity="0.8"/>
              </svg>
            </div>
            <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-okx-success flex items-center justify-center">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                <path d="M20 6L9 17l-5-5"/>
              </svg>
            </div>
          </div>

          <div className="text-center">
            <h1 className="text-2xl font-bold text-white tracking-tight">
              OKX Wallet
            </h1>
            <p className="text-sm text-okx-text-secondary mt-1.5 leading-relaxed max-w-[200px] mx-auto">
              Your gateway to the decentralized web
            </p>
          </div>
        </div>

        <div className="w-full flex flex-col gap-2.5">
          {[
            { icon: 'M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5', label: '120+ blockchain networks' },
            { icon: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z', label: 'Non-custodial & self-sovereign' },
            { icon: 'M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4', label: 'DEX swaps across chains' },
            { icon: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 9a3 3 0 100 6 3 3 0 000-6z', label: 'NFT & DApp browser built-in' },
          ].map((feat, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-okx-surface/50 border border-okx-border/50">
              <div className="w-7 h-7 rounded-xl bg-okx-accent-dim flex items-center justify-center shrink-0">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="2">
                  <path d={feat.icon}/>
                </svg>
              </div>
              <span className="text-sm text-okx-text-secondary">{feat.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="px-5 pb-8 flex flex-col gap-3 relative z-10">
        <Button variant="primary" size="lg" fullWidth onClick={() => navigateTo('create-wallet')}>
          Create New Wallet
        </Button>
        <Button variant="outline" size="lg" fullWidth onClick={() => navigateTo('import-wallet')}>
          Import Existing Wallet
        </Button>
        <p className="text-center text-xs text-okx-text-tertiary mt-1 leading-relaxed">
          By continuing you agree to the{' '}
          <span className="text-okx-accent">Terms of Service</span>
        </p>
      </div>
    </div>
  )
}

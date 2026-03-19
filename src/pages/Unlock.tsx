import { useState } from 'react'
import { useWalletStore } from '@/store/walletStore'
import { useUIStore } from '@/store/uiStore'
import { Button } from '@/components/ui/Button'

export function Unlock() {
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const { unlockWallet } = useWalletStore()
  const { navigateTo } = useUIStore()

  const handleUnlock = async () => {
    if (!password) return
    setLoading(true)
    setError('')
    const success = await unlockWallet(password)
    if (success) {
      navigateTo('dashboard')
    } else {
      setError('Incorrect password')
    }
    setLoading(false)
  }

  return (
    <div className="flex flex-col h-full bg-okx-bg bg-mesh relative overflow-hidden">
      {/* Ambient glow background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full bg-okx-accent/8 blur-3xl" />
        <div className="absolute bottom-1/3 left-1/4 w-40 h-40 rounded-full bg-purple-500/5 blur-3xl" />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6 gap-8 relative z-10">
        {/* Logo section */}
        <div className="flex flex-col items-center gap-4 animate-fade-in">
          <div className="relative">
            <div className="w-20 h-20 rounded-3xl bg-gradient-accent flex items-center justify-center shadow-accent glow-accent">
              <span className="text-white font-black text-2xl tracking-tighter select-none">OKX</span>
            </div>
            <div className="absolute -inset-1 rounded-3xl bg-okx-accent/20 blur-md -z-10" />
          </div>
          <div className="text-center">
            <h2 className="text-2xl font-bold text-white tracking-tight">Welcome Back</h2>
            <p className="text-sm text-okx-text-secondary mt-1.5">Enter your password to unlock your wallet</p>
          </div>
        </div>

        {/* Password input section */}
        <div className="w-full flex flex-col gap-3 animate-slide-up">
          <div className="relative group">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleUnlock()}
              placeholder="Enter password"
              autoFocus
              className={`w-full bg-okx-surface border text-white placeholder-okx-text-tertiary rounded-2xl px-5 py-4 pr-12 text-base transition-all duration-200 focus:outline-none focus:ring-1 ${
                error
                  ? 'border-okx-error focus:border-okx-error focus:ring-okx-error/20'
                  : 'border-okx-border focus:border-okx-accent focus:ring-okx-accent/20'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(v => !v)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-okx-text-tertiary hover:text-okx-text-secondary transition-colors"
              tabIndex={-1}
            >
              {showPassword ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/>
                  <line x1="1" y1="1" x2="23" y2="23"/>
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
              )}
            </button>
          </div>

          {error && (
            <div className="flex items-center gap-2 bg-okx-error/10 border border-okx-error/20 rounded-xl px-3 py-2.5">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-okx-error shrink-0">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              <p className="text-sm text-okx-error">{error}</p>
            </div>
          )}
        </div>
      </div>

      {/* Bottom actions */}
      <div className="px-5 pb-8 flex flex-col gap-3 relative z-10">
        <Button
          variant="primary"
          size="lg"
          fullWidth
          loading={loading}
          onClick={handleUnlock}
          disabled={!password}
        >
          Unlock Wallet
        </Button>
        <button
          onClick={() => navigateTo('import-wallet')}
          className="text-sm text-okx-text-secondary hover:text-okx-accent transition-colors text-center py-1"
        >
          Forgot password? Restore with seed phrase
        </button>
      </div>
    </div>
  )
}

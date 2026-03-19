import { useState, useEffect } from 'react'
import { useUIStore } from '@/store/uiStore'
import { useWalletStore } from '@/store/walletStore'
import { generateMnemonic, createVault } from '@/services/walletService'
import { saveSession } from '@/services/walletService'
import { PageLayout } from '@/components/layout/PageLayout'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

type Step = 'generate' | 'backup' | 'verify' | 'password'

export function CreateWallet() {
  const [step, setStep] = useState<Step>('generate')
  const [mnemonic, setMnemonic] = useState('')
  const [words, setWords] = useState<string[]>([])
  const [verifyIndices, setVerifyIndices] = useState<number[]>([])
  const [verifyAnswers, setVerifyAnswers] = useState<Record<number, string>>({})
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const { navigateTo, showToast } = useUIStore()
  const { setVault } = useWalletStore()

  useEffect(() => {
    generateMnemonic().then(m => {
      setMnemonic(m)
      setWords(m.split(' '))
      const indices = Array.from({ length: 12 }, (_, i) => i)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3)
        .sort((a, b) => a - b)
      setVerifyIndices(indices)
    })
  }, [])

  const copyMnemonic = async () => {
    await navigator.clipboard.writeText(mnemonic)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const verifyPhrase = () => {
    for (const idx of verifyIndices) {
      if (verifyAnswers[idx]?.trim().toLowerCase() !== words[idx]) {
        setError(`Word #${idx + 1} is incorrect`)
        return false
      }
    }
    return true
  }

  const handleCreate = async () => {
    if (password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }
    setLoading(true)
    setError('')
    try {
      const vault = await createVault(mnemonic, password)
      await setVault(vault)
      await saveSession(mnemonic)
      showToast('Wallet created successfully!', 'success')
      navigateTo('dashboard')
    } catch (e) {
      setError('Failed to create wallet. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (step === 'generate') {
    return (
      <PageLayout title="New Wallet">
        <div className="flex flex-col gap-5 px-5 py-5">
          {/* Warning banner */}
          <div className="bg-okx-error/8 border border-okx-error/25 rounded-2xl p-4 flex gap-3">
            <div className="w-8 h-8 rounded-xl bg-okx-error/15 flex items-center justify-center shrink-0 mt-0.5">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2.5">
                <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
                <line x1="12" y1="9" x2="12" y2="13"/>
                <line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
            </div>
            <p className="text-xs text-okx-text-secondary leading-relaxed">
              <span className="text-okx-error font-semibold">Never share</span> your seed phrase with anyone. OKX will never ask for it. Anyone with this phrase can access your funds.
            </p>
          </div>

          {/* Seed phrase grid */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-white">Your Seed Phrase</h3>
              <button
                onClick={copyMnemonic}
                className={`flex items-center gap-1.5 text-xs font-medium transition-colors px-2.5 py-1.5 rounded-lg ${
                  copied
                    ? 'text-okx-success bg-okx-success/10'
                    : 'text-okx-accent hover:bg-okx-accent/10'
                }`}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  {copied
                    ? <path d="M20 6L9 17l-5-5"/>
                    : <><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></>
                  }
                </svg>
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {words.map((word, i) => (
                <div
                  key={i}
                  className="relative flex items-center gap-2 bg-okx-surface2 hover:bg-okx-surface3 rounded-xl px-3 py-2.5 border border-okx-border transition-colors"
                >
                  <span className="text-[10px] font-bold text-okx-text-tertiary w-4 shrink-0 select-none bg-okx-surface3 rounded-md px-1 py-0.5 text-center">
                    {i + 1}
                  </span>
                  <span className="text-sm font-semibold text-white">{word}</span>
                </div>
              ))}
            </div>
          </div>

          <Button variant="primary" size="lg" fullWidth onClick={() => setStep('backup')}>
            I've Backed It Up
          </Button>
        </div>
      </PageLayout>
    )
  }

  if (step === 'verify') {
    return (
      <PageLayout title="Verify Phrase">
        <div className="flex flex-col gap-5 px-5 py-5">
          <div className="bg-okx-surface2 border border-okx-border rounded-2xl p-4">
            <p className="text-sm text-okx-text-secondary leading-relaxed">
              Enter the following words from your seed phrase to confirm you've saved it correctly.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            {verifyIndices.map(idx => (
              <Input
                key={idx}
                label={`Word #${idx + 1}`}
                placeholder={`Enter word ${idx + 1}`}
                value={verifyAnswers[idx] ?? ''}
                onChange={e => setVerifyAnswers(prev => ({ ...prev, [idx]: e.target.value }))}
                autoComplete="off"
              />
            ))}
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

          <Button
            variant="primary"
            size="lg"
            fullWidth
            onClick={() => {
              if (verifyPhrase()) {
                setError('')
                setStep('password')
              }
            }}
          >
            Continue
          </Button>
        </div>
      </PageLayout>
    )
  }

  if (step === 'password') {
    return (
      <PageLayout title="Set Password">
        <div className="flex flex-col gap-5 px-5 py-5">
          <div className="bg-okx-surface2 border border-okx-border rounded-2xl p-4">
            <p className="text-sm text-okx-text-secondary leading-relaxed">
              Create a strong password to protect your wallet. You'll use this to unlock it each time.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <Input
              label="Password"
              type="password"
              placeholder="At least 8 characters"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
            <Input
              label="Confirm Password"
              type="password"
              placeholder="Repeat your password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              error={confirmPassword && password !== confirmPassword ? 'Passwords do not match' : undefined}
            />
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

          <Button
            variant="primary"
            size="lg"
            fullWidth
            loading={loading}
            onClick={handleCreate}
            disabled={!password || !confirmPassword}
          >
            Create Wallet
          </Button>
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout title="Backup Phrase">
      <div className="flex flex-col gap-5 px-5 py-5">
        {/* Info card */}
        <div className="bg-okx-surface2 border border-okx-border rounded-2xl p-4 flex flex-col gap-3">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-okx-accent/15 flex items-center justify-center shrink-0">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-white mb-1">Back up your seed phrase now</p>
              <p className="text-xs text-okx-text-secondary leading-relaxed">
                Write down these 12 words in order and store them somewhere safe offline. This is the only way to recover your wallet.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 pt-1">
            {(['Write it down', 'Store offline', 'Never share'].map((tip, i) => (
              <div key={i} className="flex items-center gap-1.5 text-[10px] text-okx-text-secondary">
                <div className="w-1 h-1 rounded-full bg-okx-accent shrink-0" />
                {tip}
              </div>
            )))}
          </div>
        </div>

        <Button variant="primary" size="lg" fullWidth onClick={() => setStep('verify')}>
          I Understand, Continue
        </Button>
        <Button variant="ghost" size="md" fullWidth onClick={() => setStep('generate')}>
          View Seed Phrase Again
        </Button>
      </div>
    </PageLayout>
  )
}

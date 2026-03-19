import { useState } from 'react'
import { useWalletStore } from '@/store/walletStore'
import { useUIStore } from '@/store/uiStore'
import { unlockVault } from '@/services/walletService'
import { PageLayout } from '@/components/layout/PageLayout'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'

export function SecurityPage() {
  const { vault, mnemonic, unlockWallet } = useWalletStore()
  const { showToast } = useUIStore()
  const [showPhrase, setShowPhrase] = useState(false)
  const [confirmPassword, setConfirmPassword] = useState('')
  const [revealedPhrase, setRevealedPhrase] = useState('')
  const [loading, setLoading] = useState(false)
  const [passwordError, setPasswordError] = useState('')

  const handleRevealPhrase = async () => {
    if (!confirmPassword) return
    setLoading(true)
    setPasswordError('')
    const success = await unlockWallet(confirmPassword)
    if (success) {
      const state = useWalletStore.getState()
      if (state.mnemonic) {
        setRevealedPhrase(state.mnemonic)
      } else if (state.vault) {
        try {
          const phrase = await unlockVault(state.vault, confirmPassword)
          setRevealedPhrase(phrase)
        } catch {
          setPasswordError('Incorrect password')
        }
      }
    } else {
      setPasswordError('Incorrect password')
    }
    setLoading(false)
  }

  const copyPhrase = async () => {
    await navigator.clipboard.writeText(revealedPhrase)
    showToast('Seed phrase copied!', 'success')
  }

  return (
    <PageLayout title="Security">
      <div className="flex flex-col gap-3 px-4 py-4">
        <div className="bg-okx-surface2 rounded-2xl border border-okx-border overflow-hidden">
          <button
            onClick={() => setShowPhrase(true)}
            className="flex items-center gap-3 px-4 py-4 w-full hover:bg-okx-surface3 transition-colors text-left"
          >
            <div className="w-9 h-9 bg-okx-warning/15 rounded-xl flex items-center justify-center text-okx-warning shrink-0">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
              </svg>
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-white">Reveal Seed Phrase</p>
              <p className="text-xs text-okx-text-secondary mt-0.5">Your 12-word recovery phrase</p>
            </div>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2">
              <path d="M9 18l6-6-6-6"/>
            </svg>
          </button>
        </div>

        <div className="bg-okx-error/10 border border-okx-error/30 rounded-xl p-3">
          <p className="text-xs text-okx-text-secondary leading-relaxed">
            <span className="text-okx-error font-semibold">Never share</span> your seed phrase or private key. Anyone with this information can steal your funds.
          </p>
        </div>

        <Modal open={showPhrase} onClose={() => { setShowPhrase(false); setConfirmPassword(''); setRevealedPhrase(''); setPasswordError('') }} title="Reveal Seed Phrase">
          {!revealedPhrase ? (
            <div className="flex flex-col gap-4">
              <div className="bg-okx-warning/10 border border-okx-warning/30 rounded-xl p-3">
                <p className="text-xs text-okx-warning leading-relaxed">
                  This will reveal your secret seed phrase. Make sure no one is watching your screen.
                </p>
              </div>
              <Input
                label="Confirm Password"
                type="password"
                placeholder="Enter your password to continue"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                error={passwordError}
              />
              <Button variant="primary" fullWidth loading={loading} onClick={handleRevealPhrase} disabled={!confirmPassword}>
                Reveal
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-3 gap-2">
                {revealedPhrase.split(' ').map((word, i) => (
                  <div key={i} className="flex items-center gap-1.5 bg-okx-surface2 rounded-lg px-2.5 py-2 border border-okx-border">
                    <span className="text-xs text-okx-text-secondary w-4">{i + 1}.</span>
                    <span className="text-sm font-medium text-white">{word}</span>
                  </div>
                ))}
              </div>
              <Button variant="secondary" fullWidth onClick={copyPhrase}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
                </svg>
                Copy Seed Phrase
              </Button>
            </div>
          )}
        </Modal>
      </div>
    </PageLayout>
  )
}

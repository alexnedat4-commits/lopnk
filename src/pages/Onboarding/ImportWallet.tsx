import { useState } from 'react'
import { useUIStore } from '@/store/uiStore'
import { useWalletStore } from '@/store/walletStore'
import { validateMnemonic, createVault, saveSession, importWalletFromPrivateKey } from '@/services/walletService'
import { PageLayout } from '@/components/layout/PageLayout'
import { Button } from '@/components/ui/Button'
import { Input, Textarea } from '@/components/ui/Input'

type ImportMethod = 'phrase' | 'privatekey'

export function ImportWallet() {
  const [method, setMethod] = useState<ImportMethod>('phrase')
  const [phrase, setPhrase] = useState('')
  const [privateKey, setPrivateKey] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const { navigateTo, showToast } = useUIStore()
  const { setVault } = useWalletStore()

  const handleImport = async () => {
    setError('')
    if (password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setLoading(true)
    try {
      if (method === 'phrase') {
        const trimmed = phrase.trim()
        const valid = await validateMnemonic(trimmed)
        if (!valid) {
          setError('Invalid seed phrase. Please check and try again.')
          setLoading(false)
          return
        }
        const vault = await createVault(trimmed, password)
        await setVault(vault)
        await saveSession(trimmed)
      } else {
        const { vault } = await importWalletFromPrivateKey(privateKey.trim(), password, null)
        await setVault(vault)
      }
      showToast('Wallet imported successfully!', 'success')
      navigateTo('dashboard')
    } catch (e) {
      setError('Import failed. Please check your input and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <PageLayout title="Import Wallet">
      <div className="flex flex-col gap-5 px-5 py-5">
        <div className="flex bg-okx-surface2 rounded-xl p-1 gap-1">
          {([
            { id: 'phrase', label: 'Seed Phrase' },
            { id: 'privatekey', label: 'Private Key' },
          ] as const).map(m => (
            <button
              key={m.id}
              onClick={() => { setMethod(m.id); setError('') }}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                method === m.id
                  ? 'bg-okx-accent text-black'
                  : 'text-okx-text-secondary hover:text-white'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {method === 'phrase' ? (
          <Textarea
            label="Seed Phrase"
            placeholder="Enter your 12 or 24-word seed phrase separated by spaces"
            value={phrase}
            onChange={e => setPhrase(e.target.value)}
            rows={4}
          />
        ) : (
          <Input
            label="Private Key"
            type="password"
            placeholder="Enter your private key (hex)"
            value={privateKey}
            onChange={e => setPrivateKey(e.target.value)}
          />
        )}

        <Input
          label="New Password"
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

        {error && (
          <div className="bg-okx-error/10 border border-okx-error/30 rounded-xl p-3">
            <p className="text-sm text-okx-error">{error}</p>
          </div>
        )}

        <Button
          variant="primary"
          size="lg"
          fullWidth
          loading={loading}
          onClick={handleImport}
          disabled={!(method === 'phrase' ? phrase : privateKey) || !password}
        >
          Import Wallet
        </Button>
      </div>
    </PageLayout>
  )
}

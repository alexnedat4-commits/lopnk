import { useState } from 'react'
import { useWalletStore } from '@/store/walletStore'
import { useUIStore } from '@/store/uiStore'
import { PageLayout } from '@/components/layout/PageLayout'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { shortAddress } from '@/lib/crypto'
import { addAccount } from '@/services/walletService'

export function AccountsPage() {
  const { vault, setVault } = useWalletStore()
  const { showToast } = useUIStore()
  const [showAdd, setShowAdd] = useState(false)
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const accounts = vault?.accounts ?? []

  const handleAddAccount = async () => {
    if (!vault) return
    setLoading(true)
    setError('')
    try {
      const { vault: updated } = await addAccount(vault, password)
      await setVault(updated)
      showToast('Account added!', 'success')
      setShowAdd(false)
      setPassword('')
    } catch {
      setError('Incorrect password')
    } finally {
      setLoading(false)
    }
  }

  const copyAddress = async (address: string) => {
    await navigator.clipboard.writeText(address)
    showToast('Address copied!', 'success')
  }

  return (
    <PageLayout title="Accounts">
      <div className="flex flex-col gap-3 px-4 py-4">
        {accounts.map(account => (
          <div key={account.id} className="flex items-center gap-3 bg-okx-surface2 rounded-2xl px-4 py-3.5 border border-okx-border">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-okx-accent to-green-400 flex items-center justify-center shrink-0">
              <span className="text-black text-sm font-black">{account.name[0]}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white">{account.name}</p>
              <div className="flex items-center gap-1">
                <p className="text-xs text-okx-text-secondary font-mono">{shortAddress(account.address)}</p>
                <button onClick={() => copyAddress(account.address)} className="text-okx-text-tertiary hover:text-okx-accent transition-colors">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
                  </svg>
                </button>
              </div>
            </div>
            {vault?.activeAccountId === account.id && (
              <div className="w-5 h-5 rounded-full bg-okx-accent flex items-center justify-center">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="3">
                  <path d="M20 6L9 17l-5-5"/>
                </svg>
              </div>
            )}
          </div>
        ))}

        <Button variant="outline" fullWidth onClick={() => setShowAdd(true)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 5v14M5 12h14"/>
          </svg>
          Add Account
        </Button>

        <Modal open={showAdd} onClose={() => { setShowAdd(false); setPassword(''); setError('') }} title="Add Account">
          <div className="flex flex-col gap-4">
            <p className="text-sm text-okx-text-secondary">Enter your password to derive the next account from your seed phrase.</p>
            <Input
              label="Password"
              type="password"
              placeholder="Your wallet password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              error={error}
            />
            <Button variant="primary" fullWidth loading={loading} onClick={handleAddAccount} disabled={!password}>
              Add Account
            </Button>
          </div>
        </Modal>
      </div>
    </PageLayout>
  )
}

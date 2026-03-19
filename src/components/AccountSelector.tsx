import { useWalletStore } from '@/store/walletStore'
import { useUIStore } from '@/store/uiStore'
import { Modal } from '@/components/ui/Modal'
import { shortAddress } from '@/lib/crypto'

interface AccountSelectorProps {
  open: boolean
  onClose: () => void
}

export function AccountSelector({ open, onClose }: AccountSelectorProps) {
  const { vault, setActiveAccount } = useWalletStore()
  const { navigateTo, showToast } = useUIStore()

  const accounts = vault?.accounts ?? []
  const activeId = vault?.activeAccountId

  const handleSelect = (id: string) => {
    setActiveAccount(id)
    onClose()
  }

  const copyAddress = async (address: string, e: React.MouseEvent) => {
    e.stopPropagation()
    await navigator.clipboard.writeText(address)
    showToast('Address copied!', 'success')
  }

  return (
    <Modal open={open} onClose={onClose} title="My Accounts">
      <div className="flex flex-col gap-2">
        {accounts.map(account => (
          <button
            key={account.id}
            onClick={() => handleSelect(account.id)}
            className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-colors w-full text-left ${
              activeId === account.id
                ? 'bg-okx-accent/15 border border-okx-accent/30'
                : 'hover:bg-okx-surface2 border border-transparent'
            }`}
          >
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-okx-accent to-green-400 flex items-center justify-center shrink-0">
              <span className="text-black text-sm font-black">{account.name[0]}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white">{account.name}</p>
              <div className="flex items-center gap-1">
                <p className="text-xs text-okx-text-secondary font-mono">
                  {shortAddress(account.address)}
                </p>
                <button
                  onClick={(e) => copyAddress(account.address, e)}
                  className="text-okx-text-tertiary hover:text-okx-accent transition-colors"
                >
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="9" y="9" width="13" height="13" rx="2" />
                    <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                  </svg>
                </button>
              </div>
            </div>
            {activeId === account.id && (
              <div className="w-5 h-5 rounded-full bg-okx-accent flex items-center justify-center shrink-0">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="3">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </div>
            )}
          </button>
        ))}

        <button
          onClick={() => { navigateTo('settings-accounts'); onClose() }}
          className="flex items-center gap-3 px-3 py-3 rounded-xl border border-dashed border-okx-border hover:border-okx-accent/50 hover:bg-okx-surface2 transition-colors w-full"
        >
          <div className="w-9 h-9 rounded-full bg-okx-surface2 flex items-center justify-center">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#b0f127" strokeWidth="2">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </div>
          <span className="text-sm text-okx-accent font-medium">Add Account</span>
        </button>
      </div>
    </Modal>
  )
}

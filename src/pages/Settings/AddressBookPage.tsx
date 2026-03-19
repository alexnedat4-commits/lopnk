import { useState, useEffect } from 'react'
import { useUIStore } from '@/store/uiStore'
import { PageLayout } from '@/components/layout/PageLayout'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { STORAGE_KEYS } from '@/lib/constants'
import { shortAddress, isValidEthAddress } from '@/lib/crypto'
import type { AddressBookEntry } from '@/types'

export function AddressBookPage() {
  const { showToast, navigateTo } = useUIStore()
  const [entries, setEntries] = useState<AddressBookEntry[]>([])
  const [showAdd, setShowAdd] = useState(false)
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')

  useEffect(() => {
    chrome.storage.local.get(STORAGE_KEYS.ADDRESS_BOOK).then(result => {
      try {
        const raw = result[STORAGE_KEYS.ADDRESS_BOOK]
        if (raw) setEntries(JSON.parse(raw))
      } catch {}
    })
  }, [])

  const saveEntries = async (updated: AddressBookEntry[]) => {
    await chrome.storage.local.set({ [STORAGE_KEYS.ADDRESS_BOOK]: JSON.stringify(updated) })
    setEntries(updated)
  }

  const handleAdd = async () => {
    if (!name.trim() || !isValidEthAddress(address)) return
    const entry: AddressBookEntry = {
      id: crypto.randomUUID(),
      name: name.trim(),
      address,
      createdAt: Date.now(),
    }
    await saveEntries([...entries, entry])
    showToast('Contact added!', 'success')
    setShowAdd(false)
    setName('')
    setAddress('')
  }

  const handleDelete = async (id: string) => {
    await saveEntries(entries.filter(e => e.id !== id))
    showToast('Contact removed', 'info')
  }

  const copyAddress = async (address: string) => {
    await navigator.clipboard.writeText(address)
    showToast('Address copied!', 'success')
  }

  return (
    <PageLayout title="Address Book" rightElement={
      <button
        onClick={() => setShowAdd(true)}
        className="w-8 h-8 flex items-center justify-center rounded-xl text-okx-accent hover:bg-okx-surface2 transition-colors"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 5v14M5 12h14"/>
        </svg>
      </button>
    }>
      <div className="flex flex-col gap-2 px-4 py-4">
        {entries.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 gap-3">
            <div className="w-14 h-14 bg-okx-surface2 rounded-2xl flex items-center justify-center">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="1.5">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                <polyline points="22,6 12,13 2,6"/>
              </svg>
            </div>
            <p className="text-sm text-okx-text-secondary">No saved addresses</p>
            <Button variant="primary" size="sm" onClick={() => setShowAdd(true)}>Add Contact</Button>
          </div>
        ) : (
          entries.map(entry => (
            <div key={entry.id} className="flex items-center gap-3 bg-okx-surface2 rounded-xl px-4 py-3 border border-okx-border">
              <div className="w-9 h-9 rounded-full bg-okx-surface3 flex items-center justify-center text-sm font-bold text-white shrink-0">
                {entry.name[0].toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white">{entry.name}</p>
                <div className="flex items-center gap-1">
                  <p className="text-xs text-okx-text-secondary font-mono">{shortAddress(entry.address)}</p>
                  <button onClick={() => copyAddress(entry.address)} className="text-okx-text-tertiary hover:text-okx-accent transition-colors">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
                    </svg>
                  </button>
                </div>
              </div>
              <button
                onClick={() => handleDelete(entry.id)}
                className="w-7 h-7 flex items-center justify-center rounded-lg text-okx-text-tertiary hover:text-okx-error hover:bg-okx-error/10 transition-colors"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
                </svg>
              </button>
            </div>
          ))
        )}
      </div>

      <Modal open={showAdd} onClose={() => { setShowAdd(false); setName(''); setAddress('') }} title="Add Contact">
        <div className="flex flex-col gap-4">
          <Input label="Name" placeholder="Contact name" value={name} onChange={e => setName(e.target.value)} />
          <Input
            label="Address"
            placeholder="0x..."
            value={address}
            onChange={e => setAddress(e.target.value)}
            error={address && !isValidEthAddress(address) ? 'Invalid address' : undefined}
          />
          <Button variant="primary" fullWidth onClick={handleAdd} disabled={!name.trim() || !isValidEthAddress(address)}>
            Save Contact
          </Button>
        </div>
      </Modal>
    </PageLayout>
  )
}

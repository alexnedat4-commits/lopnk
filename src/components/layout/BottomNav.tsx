import { useUIStore } from '@/store/uiStore'
import type { PageRoute } from '@/types'

const NAV_ITEMS: { id: PageRoute; label: string; icon: React.ReactNode }[] = [
  {
    id: 'dashboard',
    label: 'Assets',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="2" y="3" width="20" height="14" rx="2"/>
        <path d="M8 21h8M12 17v4"/>
      </svg>
    ),
  },
  {
    id: 'nfts',
    label: 'NFTs',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M4 16l4-4 4 4 4-6 4 6"/>
        <rect x="2" y="2" width="20" height="20" rx="3"/>
      </svg>
    ),
  },
  {
    id: 'swap',
    label: 'Swap',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4"/>
      </svg>
    ),
  },
  {
    id: 'history',
    label: 'Activity',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="12" r="10"/>
        <path d="M12 6v6l4 2"/>
      </svg>
    ),
  },
  {
    id: 'dapps',
    label: 'DApps',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="12" r="10"/>
        <path d="M2 12h20M12 2a15 15 0 010 20M12 2a15 15 0 000 20"/>
      </svg>
    ),
  },
]

export function BottomNav() {
  const { currentPage, navigateTo } = useUIStore()

  return (
    <nav className="flex items-stretch border-t border-okx-border bg-okx-bg shrink-0">
      {NAV_ITEMS.map(item => {
        const isActive = currentPage === item.id
        return (
          <button
            key={item.id}
            onClick={() => navigateTo(item.id)}
            className={`relative flex-1 flex flex-col items-center justify-center pt-2.5 pb-2 gap-1 transition-colors ${
              isActive ? 'text-okx-accent' : 'text-okx-text-secondary hover:text-white'
            }`}
          >
            {item.icon}
            <span className={`text-[10px] font-medium ${isActive ? 'text-okx-accent' : ''}`}>
              {item.label}
            </span>
            {isActive && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-0.5 bg-okx-accent rounded-full" />
            )}
          </button>
        )
      })}
    </nav>
  )
}

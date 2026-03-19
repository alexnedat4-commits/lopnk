import { useEffect } from 'react'
import { useWalletStore } from '@/store/walletStore'
import { useNetworkStore } from '@/store/networkStore'
import { useUIStore } from '@/store/uiStore'
import { LoadingScreen } from '@/components/ui/Spinner'
import { ToastContainer } from '@/components/ui/Toast'
import { Header } from '@/components/layout/Header'
import { BottomNav } from '@/components/layout/BottomNav'
import { Welcome } from '@/pages/Onboarding/Welcome'
import { CreateWallet } from '@/pages/Onboarding/CreateWallet'
import { ImportWallet } from '@/pages/Onboarding/ImportWallet'
import { Unlock } from '@/pages/Unlock'
import { Dashboard } from '@/pages/Dashboard'
import { Send } from '@/pages/Send'
import { Receive } from '@/pages/Receive'
import { Swap } from '@/pages/Swap'
import { Buy } from '@/pages/Buy'
import { NFTs } from '@/pages/NFTs'
import { History } from '@/pages/History'
import { DApps } from '@/pages/DApps'
import { Settings } from '@/pages/Settings'
import { SecurityPage } from '@/pages/Settings/SecurityPage'
import { AccountsPage } from '@/pages/Settings/AccountsPage'
import { PreferencesPage } from '@/pages/Settings/PreferencesPage'
import { AddressBookPage } from '@/pages/Settings/AddressBookPage'
import type { PageRoute } from '@/types'

const MAIN_PAGES: PageRoute[] = ['dashboard', 'nfts', 'swap', 'history', 'dapps']

export function App() {
  const { isLoading, isInitialized, isUnlocked, initWallet } = useWalletStore()
  const { init: initNetwork } = useNetworkStore()
  const { currentPage, navigateTo, loadSettings } = useUIStore()

  useEffect(() => {
    Promise.all([initWallet(), initNetwork(), loadSettings()])
  }, [])

  useEffect(() => {
    if (!isLoading) {
      if (!isInitialized) {
        navigateTo('welcome')
      } else if (!isUnlocked) {
        navigateTo('unlock')
      } else if (currentPage === 'welcome' || currentPage === 'unlock' || currentPage === 'create-wallet' || currentPage === 'import-wallet') {
        navigateTo('dashboard')
      }
    }
  }, [isLoading, isInitialized, isUnlocked])

  if (isLoading) return <LoadingScreen />

  const isMainPage = MAIN_PAGES.includes(currentPage)
  const isOnboarding = ['welcome', 'create-wallet', 'import-wallet', 'unlock'].includes(currentPage)

  return (
    <div className="w-[360px] h-[600px] bg-okx-bg text-white flex flex-col relative overflow-hidden font-sans">
      <ToastContainer />

      {!isOnboarding && <Header />}

      <div className={`flex-1 overflow-hidden ${isMainPage ? 'flex flex-col' : ''}`}>
        <PageContent page={currentPage} />
      </div>

      {isMainPage && <BottomNav />}
    </div>
  )
}

function PageContent({ page }: { page: PageRoute }) {
  switch (page) {
    case 'welcome': return <Welcome />
    case 'create-wallet': return <CreateWallet />
    case 'import-wallet': return <ImportWallet />
    case 'unlock': return <Unlock />
    case 'dashboard': return <Dashboard />
    case 'send': return <Send />
    case 'receive': return <Receive />
    case 'swap': return <Swap />
    case 'buy': return <Buy />
    case 'nfts': return <NFTs />
    case 'history': return <History />
    case 'dapps': return <DApps />
    case 'settings': return <Settings />
    case 'settings-security': return <SecurityPage />
    case 'settings-accounts': return <AccountsPage />
    case 'settings-preferences': return <PreferencesPage />
    case 'settings-address-book': return <AddressBookPage />
    default: return <Dashboard />
  }
}

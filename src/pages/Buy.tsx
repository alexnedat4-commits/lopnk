import { useState } from 'react'
import { useWalletStore } from '@/store/walletStore'
import { useNetworkStore } from '@/store/networkStore'
import { PageLayout } from '@/components/layout/PageLayout'
import { Button } from '@/components/ui/Button'

const PROVIDERS = [
  {
    id: 'transak',
    name: 'Transak',
    description: 'Credit/Debit card, Bank transfer',
    fees: '0.99%',
    icon: '🏦',
    url: 'https://global.transak.com',
    minAmount: 30,
  },
  {
    id: 'moonpay',
    name: 'MoonPay',
    description: 'Credit/Debit card, Apple Pay',
    fees: '1.5%',
    icon: '🌙',
    url: 'https://buy.moonpay.com',
    minAmount: 20,
  },
  {
    id: 'banxa',
    name: 'Banxa',
    description: 'Bank transfer, Interac, POLi',
    fees: '1.0%',
    icon: '💳',
    url: 'https://pay.banxa.com',
    minAmount: 50,
  },
]

const CRYPTOS = [
  { symbol: 'ETH', name: 'Ethereum' },
  { symbol: 'BTC', name: 'Bitcoin' },
  { symbol: 'BNB', name: 'BNB' },
  { symbol: 'SOL', name: 'Solana' },
  { symbol: 'USDT', name: 'Tether' },
  { symbol: 'USDC', name: 'USD Coin' },
]

// SVG icons for providers
const PROVIDER_ICONS: Record<string, React.ReactNode> = {
  transak: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="2" y="5" width="20" height="14" rx="2"/>
      <path d="M2 10h20"/>
      <path d="M7 15h2M11 15h6"/>
    </svg>
  ),
  moonpay: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>
    </svg>
  ),
  banxa: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="11" width="18" height="11" rx="2"/>
      <path d="M7 11V7a5 5 0 0110 0v4"/>
      <circle cx="12" cy="16" r="1" fill="currentColor"/>
    </svg>
  ),
}

export function Buy() {
  const { getActiveAccount } = useWalletStore()
  const { getActiveNetwork } = useNetworkStore()
  const [amount, setAmount] = useState('100')
  const [selectedCrypto, setSelectedCrypto] = useState('ETH')
  const [selectedCurrency, setSelectedCurrency] = useState('USD')

  const account = getActiveAccount()
  const network = getActiveNetwork()

  const handleBuy = (provider: typeof PROVIDERS[0]) => {
    const params = new URLSearchParams({
      cryptoCurrencyCode: selectedCrypto,
      fiatCurrency: selectedCurrency,
      fiatAmount: amount,
      walletAddress: account?.address ?? '',
      network: network.shortName.toLowerCase(),
    })
    const url = `${provider.url}/?${params.toString()}`
    chrome.tabs.create({ url })
  }

  return (
    <PageLayout title="Buy Crypto">
      <div className="flex flex-col gap-4 px-4 py-4">
        {/* Amount input card */}
        <div className="bg-okx-surface2 rounded-2xl p-4 border border-okx-border focus-within:border-okx-accent transition-colors">
          <p className="text-xs font-medium text-okx-text-secondary mb-3">I want to spend</p>
          <div className="flex items-center gap-3">
            <input
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              className="flex-1 bg-transparent text-3xl font-bold text-white focus:outline-none"
            />
            <select
              value={selectedCurrency}
              onChange={e => setSelectedCurrency(e.target.value)}
              className="bg-okx-surface3 text-white text-sm font-semibold rounded-xl px-3 py-2 border border-okx-border focus:outline-none cursor-pointer hover:bg-okx-border transition-colors"
            >
              {['USD', 'EUR', 'GBP', 'CAD', 'AUD'].map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Crypto selector chips */}
        <div>
          <p className="text-xs font-medium text-okx-text-secondary mb-2.5">I want to receive</p>
          <div className="flex gap-2 flex-wrap">
            {CRYPTOS.map(crypto => (
              <button
                key={crypto.symbol}
                onClick={() => setSelectedCrypto(crypto.symbol)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-sm font-semibold transition-all ${
                  selectedCrypto === crypto.symbol
                    ? 'bg-okx-accent/15 border-okx-accent text-okx-accent'
                    : 'border-okx-border text-okx-text-secondary hover:border-okx-border-light hover:text-white'
                }`}
              >
                {crypto.symbol}
              </button>
            ))}
          </div>
        </div>

        {/* Provider cards */}
        <div>
          <p className="text-xs font-medium text-okx-text-secondary mb-2.5">Select Provider</p>
          <div className="flex flex-col gap-2">
            {PROVIDERS.map(provider => (
              <div
                key={provider.id}
                className="flex items-center gap-3 bg-okx-surface2 rounded-xl p-3.5 border border-okx-border hover:border-okx-border-light transition-colors"
              >
                {/* Provider SVG icon */}
                <div className="w-11 h-11 bg-okx-surface3 border border-okx-border rounded-xl flex items-center justify-center text-okx-text-secondary shrink-0">
                  {PROVIDER_ICONS[provider.id]}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-white">{provider.name}</p>
                    <p className="text-xs text-okx-accent font-semibold bg-okx-accent/10 px-2 py-0.5 rounded-lg">
                      Fee: {provider.fees}
                    </p>
                  </div>
                  <p className="text-xs text-okx-text-secondary mt-0.5">{provider.description}</p>
                  <p className="text-[10px] text-okx-text-tertiary mt-0.5">
                    Min: {selectedCurrency} {provider.minAmount}
                  </p>
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleBuy(provider)}
                  disabled={parseFloat(amount) < provider.minAmount}
                >
                  Buy
                </Button>
              </div>
            ))}
          </div>
        </div>

        {/* Disclaimer */}
        <div className="bg-okx-surface2 border border-okx-border/50 rounded-xl p-3.5">
          <div className="flex items-start gap-2">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-okx-text-tertiary shrink-0 mt-0.5">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            <p className="text-xs text-okx-text-secondary leading-relaxed">
              Purchases are processed by third-party providers. OKX Wallet does not hold your funds during purchase.
            </p>
          </div>
        </div>
      </div>
    </PageLayout>
  )
}

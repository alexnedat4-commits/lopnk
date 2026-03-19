export interface WalletAccount {
  id: string
  name: string
  address: string
  solanaAddress?: string
  btcAddress?: string
  index: number
  createdAt: number
}

export interface EncryptedVault {
  encryptedMnemonic: string
  salt: string
  iv: string
  accounts: WalletAccount[]
  activeAccountId: string
}

export interface Network {
  id: string
  name: string
  shortName: string
  chainId: number
  rpcUrl: string
  explorerUrl: string
  nativeCurrency: {
    name: string
    symbol: string
    decimals: number
  }
  iconColor: string
  iconBg: string
  type: 'evm' | 'solana' | 'bitcoin' | 'tron' | 'cosmos'
  isTestnet?: boolean
  moralisChain?: string
  ankrChain?: string
  scanApiUrl?: string
  logoUrl?: string
}

export interface Token {
  address: string
  symbol: string
  name: string
  decimals: number
  balance: string
  balanceFormatted: string
  balanceUsd: number
  price: number
  priceChange24h: number
  logoUrl?: string
  networkId: string
  isNative?: boolean
  isVerified?: boolean
}

export interface NFTItem {
  tokenId: string
  contractAddress: string
  name: string
  description?: string
  imageUrl: string
  collectionName: string
  networkId: string
  floorPrice?: number
  traits?: { trait_type: string; value: string }[]
}

export interface Transaction {
  hash: string
  from: string
  to: string
  value: string
  valueFormatted: string
  tokenSymbol?: string
  tokenAddress?: string
  timestamp: number
  status: 'confirmed' | 'pending' | 'failed'
  type: 'send' | 'receive' | 'swap' | 'approve' | 'contract' | 'nft'
  networkId: string
  gasUsed?: string
  gasPrice?: string
  blockNumber?: number
  usdValue?: number
}

export interface SwapQuote {
  fromToken: Token
  toToken: Token
  fromAmount: string
  toAmount: string
  toAmountFormatted: string
  price: string
  priceImpact: number
  gasEstimate: string
  route: string[]
  allowanceTarget: string
  calldata: string
  to: string
  value: string
  slippage: number
}

export interface AddressBookEntry {
  id: string
  name: string
  address: string
  networkId?: string
  notes?: string
  createdAt: number
}

export interface AppSettings {
  currency: string
  language: string
  theme: 'dark' | 'light'
  hideBalance: boolean
  autoLockMinutes: number
  showTestnets: boolean
  gasSpeed: 'slow' | 'standard' | 'fast'
  slippage: number
}

export type PageRoute =
  | 'welcome'
  | 'create-wallet'
  | 'import-wallet'
  | 'unlock'
  | 'dashboard'
  | 'send'
  | 'receive'
  | 'swap'
  | 'buy'
  | 'nfts'
  | 'history'
  | 'dapps'
  | 'settings'
  | 'settings-accounts'
  | 'settings-networks'
  | 'settings-security'
  | 'settings-preferences'
  | 'settings-address-book'
  | 'token-detail'

export interface DApp {
  id: string
  name: string
  url: string
  description: string
  category: string
  iconUrl: string
  chains: string[]
  verified: boolean
}

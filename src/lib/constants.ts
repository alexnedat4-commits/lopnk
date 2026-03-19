export const STORAGE_KEYS = {
  VAULT: 'okx_vault',
  SETTINGS: 'okx_settings',
  ACTIVE_NETWORK: 'okx_active_network',
  CUSTOM_TOKENS: 'okx_custom_tokens',
  ADDRESS_BOOK: 'okx_address_book',
  DAPP_CONNECTIONS: 'okx_dapp_connections',
  LAST_UNLOCK: 'okx_last_unlock',
  SESSION_KEY: 'okx_session',
} as const

export const DEFAULT_SETTINGS = {
  currency: 'USD',
  language: 'en',
  theme: 'dark' as const,
  hideBalance: false,
  autoLockMinutes: 15,
  showTestnets: false,
  gasSpeed: 'standard' as const,
  slippage: 0.5,
}

export const COINGECKO_BASE = 'https://api.coingecko.com/api/v3'
export const ANKR_RPC = 'https://rpc.ankr.com/multichain'
export const MORALIS_BASE = 'https://deep-index.moralis.io/api/v2.2'
export const MORALIS_API_KEY = import.meta.env.VITE_MORALIS_API_KEY as string | undefined
export const ZERO_X_API_KEY = import.meta.env.VITE_ZERO_X_API_KEY as string | undefined

export const NATIVE_TOKEN_IDS: Record<string, string> = {
  ethereum: 'ethereum',
  bsc: 'binancecoin',
  polygon: 'matic-network',
  arbitrum: 'ethereum',
  optimism: 'ethereum',
  base: 'ethereum',
  avalanche: 'avalanche-2',
  fantom: 'fantom',
  cronos: 'crypto-com-chain',
  okc: 'oec-token',
  solana: 'solana',
  tron: 'tron',
  bitcoin: 'bitcoin',
  zksync: 'ethereum',
  linea: 'ethereum',
}

export const TOP_TOKENS_BY_NETWORK: Record<string, string[]> = {
  ethereum: [
    '0xdAC17F958D2ee523a2206206994597C13D831ec7',
    '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
    '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',
    '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
    '0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984',
    '0x514910771AF9Ca656af840dff83E8264EcF986CA',
  ],
  bsc: [
    '0x55d398326f99059fF775485246999027B3197955',
    '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d',
    '0x7130d2A12B9BCbFAe4f2634d864A1Ee1Ce3Ead9c',
    '0x2170Ed0880ac9A755fd29B2688956BD959F933F8',
  ],
  polygon: [
    '0xc2132D05D31c914a87C6611C10748AEb04B58e8F',
    '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
    '0x1BFD67037B42Cf73acF2047067bd4F2C47D9BfD6',
    '0x7ceB23fD6bC0adD59E62ac25578270cFf1b9f619',
  ],
}

export const GAS_MULTIPLIERS = {
  slow: 0.8,
  standard: 1.0,
  fast: 1.5,
}

export const SWAP_PROVIDERS = {
  ZERO_X: 'https://api.0x.org',
  ONE_INCH: 'https://api.1inch.dev/swap/v6.0',
}

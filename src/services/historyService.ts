import axios from 'axios'
import type { Transaction, Network } from '@/types'

interface ScanTx {
  hash: string
  from: string
  to: string
  value: string
  timeStamp: string
  isError: string
  input: string
  tokenSymbol?: string
  contractAddress?: string
  tokenDecimal?: string
}

export async function getEVMTransactions(
  address: string,
  network: Network,
  scanApiKey?: string,
  page = 1,
  limit = 25
): Promise<Transaction[]> {
  if (!network.scanApiUrl) return []

  try {
    const params: Record<string, string | number> = {
      module: 'account',
      action: 'txlist',
      address,
      startblock: 0,
      endblock: 99999999,
      page,
      offset: limit,
      sort: 'desc',
    }
    if (scanApiKey) params.apikey = scanApiKey

    const resp = await axios.get(network.scanApiUrl, { params, timeout: 10000 })
    const txs: ScanTx[] = resp.data?.result ?? []

    const addrLower = address.toLowerCase()
    return txs.map(tx => {
      const isReceive = tx.to?.toLowerCase() === addrLower
      const isContract = tx.input && tx.input !== '0x'
      let type: Transaction['type'] = isReceive ? 'receive' : 'send'
      if (isContract && !isReceive) type = 'contract'

      const value = parseFloat(tx.value) / 1e18
      return {
        hash: tx.hash,
        from: tx.from,
        to: tx.to,
        value: tx.value,
        valueFormatted: value.toFixed(6),
        timestamp: parseInt(tx.timeStamp) * 1000,
        status: tx.isError === '0' ? 'confirmed' : 'failed',
        type,
        networkId: network.id,
        tokenSymbol: network.nativeCurrency.symbol,
      } as Transaction
    })
  } catch {
    return []
  }
}

export async function getERC20Transactions(
  address: string,
  network: Network,
  scanApiKey?: string,
  page = 1,
  limit = 25
): Promise<Transaction[]> {
  if (!network.scanApiUrl) return []

  try {
    const params: Record<string, string | number> = {
      module: 'account',
      action: 'tokentx',
      address,
      startblock: 0,
      endblock: 99999999,
      page,
      offset: limit,
      sort: 'desc',
    }
    if (scanApiKey) params.apikey = scanApiKey

    const resp = await axios.get(network.scanApiUrl, { params, timeout: 10000 })
    const txs: ScanTx[] = resp.data?.result ?? []

    const addrLower = address.toLowerCase()
    return txs.map(tx => {
      const isReceive = tx.to?.toLowerCase() === addrLower
      const decimals = parseInt(tx.tokenDecimal ?? '18')
      const value = parseFloat(tx.value) / Math.pow(10, decimals)
      return {
        hash: tx.hash,
        from: tx.from,
        to: tx.to,
        value: tx.value,
        valueFormatted: value.toFixed(6),
        timestamp: parseInt(tx.timeStamp) * 1000,
        status: 'confirmed',
        type: isReceive ? 'receive' : 'send',
        networkId: network.id,
        tokenSymbol: tx.tokenSymbol,
        tokenAddress: tx.contractAddress,
      } as Transaction
    })
  } catch {
    return []
  }
}

export async function getAllTransactions(
  address: string,
  network: Network,
  scanApiKey?: string
): Promise<Transaction[]> {
  const [native, erc20] = await Promise.all([
    getEVMTransactions(address, network, scanApiKey),
    getERC20Transactions(address, network, scanApiKey),
  ])

  const combined = [...native, ...erc20]
  const seen = new Set<string>()
  const unique = combined.filter(tx => {
    if (seen.has(tx.hash)) return false
    seen.add(tx.hash)
    return true
  })
  return unique.sort((a, b) => b.timestamp - a.timestamp)
}

export function formatTxDate(timestamp: number): string {
  const date = new Date(timestamp)
  const now = Date.now()
  const diff = now - timestamp
  const minute = 60 * 1000
  const hour = 60 * minute
  const day = 24 * hour

  if (diff < minute) return 'Just now'
  if (diff < hour) return `${Math.floor(diff / minute)}m ago`
  if (diff < day) return `${Math.floor(diff / hour)}h ago`
  if (diff < 7 * day) return `${Math.floor(diff / day)}d ago`
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

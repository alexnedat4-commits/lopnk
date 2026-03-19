import axios from 'axios'
import { COINGECKO_BASE, NATIVE_TOKEN_IDS } from '@/lib/constants'
import { upsertTokenPrice, getCachedPrices } from '@/lib/supabase'

const priceCache = new Map<string, { price: number; change24h: number; ts: number }>()
const CACHE_TTL = 60 * 1000

export async function getTokenPrices(
  coingeckoIds: string[],
  currency = 'usd'
): Promise<Record<string, { price: number; change24h: number }>> {
  if (coingeckoIds.length === 0) return {}

  const result: Record<string, { price: number; change24h: number }> = {}
  const toFetch: string[] = []
  const now = Date.now()

  for (const id of coingeckoIds) {
    const cached = priceCache.get(id)
    if (cached && now - cached.ts < CACHE_TTL) {
      result[id] = { price: cached.price, change24h: cached.change24h }
    } else {
      toFetch.push(id)
    }
  }

  if (toFetch.length === 0) return result

  try {
    const dbPrices = await getCachedPrices(toFetch)
    const dbFresh: string[] = []
    for (const p of dbPrices) {
      const age = now - new Date(p.updated_at).getTime()
      if (age < 5 * 60 * 1000) {
        result[p.coingecko_id] = { price: p.usd_price, change24h: p.price_change_24h }
        priceCache.set(p.coingecko_id, { price: p.usd_price, change24h: p.price_change_24h, ts: now })
        dbFresh.push(p.coingecko_id)
      }
    }
    const stillNeeded = toFetch.filter(id => !dbFresh.includes(id))

    if (stillNeeded.length > 0) {
      const resp = await axios.get(`${COINGECKO_BASE}/simple/price`, {
        params: {
          ids: stillNeeded.join(','),
          vs_currencies: currency,
          include_24hr_change: true,
        },
        timeout: 8000,
      })
      const data = resp.data as Record<string, { [key: string]: number }>
      for (const id of stillNeeded) {
        const priceData = data[id]
        if (priceData) {
          const price = priceData[currency] ?? 0
          const change24h = priceData[`${currency}_24h_change`] ?? 0
          result[id] = { price, change24h }
          priceCache.set(id, { price, change24h, ts: now })
          upsertTokenPrice({ coingecko_id: id, usd_price: price, price_change_24h: change24h }).catch(() => {})
        }
      }
    }
  } catch {
    // silently fail
  }

  return result
}

export async function getNativeTokenPrice(networkId: string): Promise<{ price: number; change24h: number }> {
  const cgId = NATIVE_TOKEN_IDS[networkId]
  if (!cgId) return { price: 0, change24h: 0 }
  const prices = await getTokenPrices([cgId])
  return prices[cgId] ?? { price: 0, change24h: 0 }
}

export function formatUsd(amount: number, compact = false): string {
  if (compact && amount >= 1000000) {
    return `$${(amount / 1000000).toFixed(2)}M`
  }
  if (compact && amount >= 1000) {
    return `$${(amount / 1000).toFixed(2)}K`
  }
  if (amount < 0.01 && amount > 0) {
    return `$${amount.toFixed(6)}`
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatPercent(value: number): string {
  const sign = value >= 0 ? '+' : ''
  return `${sign}${value.toFixed(2)}%`
}

export function formatBalance(balance: string, decimals = 4): string {
  const num = parseFloat(balance)
  if (isNaN(num)) return '0'
  if (num === 0) return '0'
  if (num < 0.0001) return '<0.0001'
  return num.toFixed(decimals).replace(/\.?0+$/, '')
}

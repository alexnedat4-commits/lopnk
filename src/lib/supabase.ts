import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export interface CachedTokenMetadata {
  address: string
  network_id: string
  symbol: string
  name: string
  decimals: number
  logo_url: string | null
  coingecko_id: string | null
  verified: boolean
}

export interface CachedPrice {
  coingecko_id: string
  usd_price: number
  price_change_24h: number
  updated_at: string
}

export interface DAppEntry {
  id: string
  name: string
  url: string
  description: string
  category: string
  icon_url: string
  chains: string[]
  verified: boolean
  tvl: number | null
  users_count: number | null
}

export async function getTokenMetadata(
  address: string,
  networkId: string
): Promise<CachedTokenMetadata | null> {
  const { data } = await supabase
    .from('token_metadata')
    .select('*')
    .eq('address', address.toLowerCase())
    .eq('network_id', networkId)
    .maybeSingle()
  return data
}

export async function getCachedPrices(
  coingeckoIds: string[]
): Promise<CachedPrice[]> {
  const { data } = await supabase
    .from('token_prices')
    .select('*')
    .in('coingecko_id', coingeckoIds)
  return data ?? []
}

export async function upsertTokenPrice(price: Omit<CachedPrice, 'updated_at'>) {
  await supabase.from('token_prices').upsert({
    ...price,
    updated_at: new Date().toISOString(),
  })
}

export async function getDApps(category?: string): Promise<DAppEntry[]> {
  let query = supabase.from('dapps').select('*').eq('verified', true)
  if (category && category !== 'all') {
    query = query.eq('category', category)
  }
  const { data } = await query.order('tvl', { ascending: false }).limit(50)
  return data ?? []
}

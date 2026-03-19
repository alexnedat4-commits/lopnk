import axios from 'axios'
import type { NFTItem, Network } from '@/types'
import { MORALIS_BASE, MORALIS_API_KEY } from '@/lib/constants'

export async function getNFTsAnkr(
  address: string,
  ankrChain: string
): Promise<NFTItem[]> {
  try {
    const resp = await fetch('https://rpc.ankr.com/multichain', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        method: 'ankr_getNFTsByOwner',
        params: {
          walletAddress: address,
          blockchain: [ankrChain],
          pageSize: 50,
        },
        id: 1,
      }),
    })
    const data = await resp.json()
    const assets = data?.result?.assets ?? []
    return assets.map((a: {
      tokenId: string
      contractAddress: string
      name?: string
      description?: string
      imageUrl?: string
      collectionName?: string
      blockchain: string
      traits?: { trait_type: string; value: string }[]
    }) => ({
      tokenId: a.tokenId,
      contractAddress: a.contractAddress,
      name: a.name ?? `#${a.tokenId}`,
      description: a.description,
      imageUrl: a.imageUrl ?? '',
      collectionName: a.collectionName ?? 'Unknown Collection',
      networkId: a.blockchain,
      traits: a.traits ?? [],
    } as NFTItem))
  } catch {
    return []
  }
}

export async function getNFTsMoralis(
  address: string,
  chain: string,
  moralisApiKey: string,
  networkId: string
): Promise<NFTItem[]> {
  try {
    const resp = await axios.get(`${MORALIS_BASE}/${address}/nft`, {
      params: { chain, format: 'decimal', media_items: true },
      headers: { 'X-API-Key': moralisApiKey },
    })
    const results = resp.data?.result ?? []
    return results.map((nft: {
      token_id: string
      token_address: string
      name?: string
      metadata?: string
      normalized_metadata?: {
        name?: string
        description?: string
        image?: string
        attributes?: { trait_type: string; value: string }[]
      }
      collection_name?: string
    }) => {
      let metadata: { name?: string; description?: string; image?: string; attributes?: { trait_type: string; value: string }[] } = {}
      try {
        if (nft.metadata) metadata = JSON.parse(nft.metadata)
      } catch {}
      const normalized = nft.normalized_metadata ?? {}
      return {
        tokenId: nft.token_id,
        contractAddress: nft.token_address,
        name: normalized.name ?? metadata.name ?? `#${nft.token_id}`,
        description: normalized.description ?? metadata.description,
        imageUrl: normalized.image ?? metadata.image ?? '',
        collectionName: nft.collection_name ?? 'Unknown Collection',
        networkId,
        traits: normalized.attributes ?? metadata.attributes ?? [],
      } as NFTItem
    })
  } catch {
    return []
  }
}

export async function getNFTs(
  address: string,
  network: Network
): Promise<NFTItem[]> {
  if (network.type !== 'evm') return []

  if (network.ankrChain) {
    const nfts = await getNFTsAnkr(address, network.ankrChain)
    if (nfts.length > 0) return nfts
  }

  if (MORALIS_API_KEY && network.moralisChain) {
    return getNFTsMoralis(address, network.moralisChain, MORALIS_API_KEY, network.id)
  }

  return []
}

export function getNFTImageUrl(nft: NFTItem): string {
  if (!nft.imageUrl) return ''
  if (nft.imageUrl.startsWith('ipfs://')) {
    return `https://ipfs.io/ipfs/${nft.imageUrl.replace('ipfs://', '')}`
  }
  return nft.imageUrl
}

import { ethers } from 'ethers'
import axios from 'axios'
import type { Token, Network } from '@/types'
import { ANKR_RPC, MORALIS_BASE, MORALIS_API_KEY } from '@/lib/constants'

const ERC20_ABI = [
  'function balanceOf(address owner) view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
  'function name() view returns (string)',
]

export async function getNativeBalance(address: string, network: Network): Promise<string> {
  try {
    if (network.type === 'solana') {
      const resp = await fetch(network.rpcUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: 'getBalance',
          params: [address],
        }),
      })
      const data = await resp.json()
      const lamports = data?.result?.value ?? 0
      return ethers.formatUnits(lamports.toString(), 9)
    }

    const provider = new ethers.JsonRpcProvider(network.rpcUrl)
    const balance = await provider.getBalance(address)
    return ethers.formatEther(balance)
  } catch {
    return '0'
  }
}

export async function getERC20Balance(
  tokenAddress: string,
  walletAddress: string,
  network: Network
): Promise<{ balance: string; decimals: number; symbol: string; name: string }> {
  try {
    const provider = new ethers.JsonRpcProvider(network.rpcUrl)
    const contract = new ethers.Contract(tokenAddress, ERC20_ABI, provider)
    const [balance, decimals, symbol, name] = await Promise.all([
      contract.balanceOf(walletAddress) as Promise<bigint>,
      contract.decimals() as Promise<bigint>,
      contract.symbol() as Promise<string>,
      contract.name() as Promise<string>,
    ])
    const dec = Number(decimals)
    return {
      balance: ethers.formatUnits(balance, dec),
      decimals: dec,
      symbol,
      name,
    }
  } catch {
    return { balance: '0', decimals: 18, symbol: 'UNKNOWN', name: 'Unknown' }
  }
}

export async function getTokenBalancesAnkr(
  address: string,
  ankrChain: string
): Promise<Token[]> {
  try {
    const resp = await fetch(ANKR_RPC, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        method: 'ankr_getAccountBalance',
        params: {
          walletAddress: address,
          blockchain: [ankrChain],
          onlyWhitelisted: false,
          pageSize: 50,
        },
        id: 1,
      }),
    })
    const data = await resp.json()
    const assets = data?.result?.assets ?? []
    return assets.map((asset: {
      contractAddress?: string
      tokenType?: string
      tokenSymbol: string
      tokenName: string
      tokenDecimals: number
      balance: string
      balanceUsd: string
      tokenPrice: string
      thumbnail?: string
      blockchain: string
    }) => ({
      address: asset.contractAddress ?? 'native',
      symbol: asset.tokenSymbol,
      name: asset.tokenName,
      decimals: asset.tokenDecimals ?? 18,
      balance: asset.balance ?? '0',
      balanceFormatted: parseFloat(asset.balance ?? '0').toFixed(6),
      balanceUsd: parseFloat(asset.balanceUsd ?? '0'),
      price: parseFloat(asset.tokenPrice ?? '0'),
      priceChange24h: 0,
      logoUrl: asset.thumbnail,
      networkId: asset.blockchain,
      isNative: asset.tokenType === 'NATIVE',
    } as Token))
  } catch {
    return []
  }
}

export async function getTokenBalancesMoralis(
  address: string,
  chain: string,
  apiKey: string,
  networkId: string
): Promise<Token[]> {
  try {
    const resp = await axios.get(`${MORALIS_BASE}/${address}/erc20`, {
      params: { chain, exclude_spam: true },
      headers: { 'X-API-Key': apiKey },
      timeout: 12000,
    })
    const tokens = resp.data ?? []
    return tokens.map((t: {
      token_address: string
      symbol: string
      name: string
      decimals: number
      balance: string
      usd_value?: number
      usd_price?: number
      usd_price_24hr_percent_change?: number
      logo?: string
      thumbnail?: string
      verified_contract?: boolean
    }) => {
      const decimals = Number(t.decimals) || 18
      const balanceFormatted = ethers.formatUnits(t.balance, decimals)
      return {
        address: t.token_address,
        symbol: t.symbol,
        name: t.name,
        decimals,
        balance: balanceFormatted,
        balanceFormatted: parseFloat(balanceFormatted).toFixed(6),
        balanceUsd: t.usd_value ?? 0,
        price: t.usd_price ?? 0,
        priceChange24h: t.usd_price_24hr_percent_change ?? 0,
        logoUrl: t.thumbnail ?? t.logo,
        networkId,
        isNative: false,
        isVerified: t.verified_contract ?? false,
      } as Token
    })
  } catch {
    return []
  }
}

export async function getNativeBalanceMoralis(
  address: string,
  chain: string,
  apiKey: string,
  network: Network
): Promise<Token> {
  try {
    const resp = await axios.get(`${MORALIS_BASE}/${address}/balance`, {
      params: { chain },
      headers: { 'X-API-Key': apiKey },
      timeout: 10000,
    })
    const balanceWei = resp.data?.balance ?? '0'
    const balanceFormatted = ethers.formatUnits(balanceWei, network.nativeCurrency.decimals)
    return {
      address: 'native',
      symbol: network.nativeCurrency.symbol,
      name: network.nativeCurrency.name,
      decimals: network.nativeCurrency.decimals,
      balance: balanceFormatted,
      balanceFormatted: parseFloat(balanceFormatted).toFixed(6),
      balanceUsd: 0,
      price: 0,
      priceChange24h: 0,
      logoUrl: network.logoUrl,
      networkId: network.id,
      isNative: true,
    }
  } catch {
    const fallback = await getNativeBalance(address, network)
    return {
      address: 'native',
      symbol: network.nativeCurrency.symbol,
      name: network.nativeCurrency.name,
      decimals: network.nativeCurrency.decimals,
      balance: fallback,
      balanceFormatted: parseFloat(fallback).toFixed(6),
      balanceUsd: 0,
      price: 0,
      priceChange24h: 0,
      logoUrl: network.logoUrl,
      networkId: network.id,
      isNative: true,
    }
  }
}

export async function getAllBalances(
  address: string,
  network: Network
): Promise<Token[]> {
  const apiKey = MORALIS_API_KEY

  if (network.type === 'evm' && apiKey && network.moralisChain) {
    const [nativeToken, erc20Tokens] = await Promise.all([
      getNativeBalanceMoralis(address, network.moralisChain, apiKey, network),
      getTokenBalancesMoralis(address, network.moralisChain, apiKey, network.id),
    ])
    return [nativeToken, ...erc20Tokens]
  }

  if (network.type === 'evm' && network.ankrChain) {
    const ankrTokens = await getTokenBalancesAnkr(address, network.ankrChain)
    if (ankrTokens.length > 0) return ankrTokens
  }

  const nativeBalance = await getNativeBalance(address, network)
  return [{
    address: 'native',
    symbol: network.nativeCurrency.symbol,
    name: network.nativeCurrency.name,
    decimals: network.nativeCurrency.decimals,
    balance: nativeBalance,
    balanceFormatted: parseFloat(nativeBalance).toFixed(6),
    balanceUsd: 0,
    price: 0,
    priceChange24h: 0,
    logoUrl: network.logoUrl,
    networkId: network.id,
    isNative: true,
  }]
}

export async function estimateGas(
  from: string,
  to: string,
  value: string,
  data: string,
  network: Network
): Promise<{ gasLimit: bigint; gasPrice: bigint; totalFeeEth: string }> {
  try {
    const provider = new ethers.JsonRpcProvider(network.rpcUrl)
    const [gasLimit, feeData] = await Promise.all([
      provider.estimateGas({ from, to, value: ethers.parseEther(value || '0'), data }),
      provider.getFeeData(),
    ])
    const gasPrice = feeData.gasPrice ?? ethers.parseUnits('20', 'gwei')
    const totalFee = gasLimit * gasPrice
    return {
      gasLimit,
      gasPrice,
      totalFeeEth: ethers.formatEther(totalFee),
    }
  } catch {
    const gasLimit = BigInt(21000)
    const gasPrice = ethers.parseUnits('20', 'gwei')
    return {
      gasLimit,
      gasPrice,
      totalFeeEth: ethers.formatEther(gasLimit * gasPrice),
    }
  }
}

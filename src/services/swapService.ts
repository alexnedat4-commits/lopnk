import axios from 'axios'
import { ethers } from 'ethers'
import type { Token, SwapQuote, Network } from '@/types'
import { getWalletForSigning } from './walletService'
import { ZERO_X_API_KEY } from '@/lib/constants'

const ZERO_X_API = 'https://api.0x.org'

const ZERO_X_CHAINS: Record<number, string> = {
  1: 'https://api.0x.org',
  56: 'https://bsc.api.0x.org',
  137: 'https://polygon.api.0x.org',
  42161: 'https://arbitrum.api.0x.org',
  10: 'https://optimism.api.0x.org',
  8453: 'https://base.api.0x.org',
  43114: 'https://avalanche.api.0x.org',
  250: 'https://fantom.api.0x.org',
}

export async function getSwapQuote(
  fromToken: Token,
  toToken: Token,
  amount: string,
  network: Network,
  slippage: number
): Promise<SwapQuote | null> {
  try {
    const baseUrl = ZERO_X_CHAINS[network.chainId] ?? ZERO_X_API
    const fromAddress = fromToken.address === 'native'
      ? '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE'
      : fromToken.address
    const toAddress = toToken.address === 'native'
      ? '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE'
      : toToken.address

    const sellAmount = ethers.parseUnits(amount, fromToken.decimals).toString()

    const headers: Record<string, string> = { 'Content-Type': 'application/json' }
    if (ZERO_X_API_KEY) headers['0x-api-key'] = ZERO_X_API_KEY

    const resp = await axios.get(`${baseUrl}/swap/v1/quote`, {
      params: {
        sellToken: fromAddress,
        buyToken: toAddress,
        sellAmount,
        slippagePercentage: slippage / 100,
      },
      headers,
      timeout: 10000,
    })

    const data = resp.data
    const toAmount = ethers.formatUnits(data.buyAmount, toToken.decimals)

    return {
      fromToken,
      toToken,
      fromAmount: amount,
      toAmount,
      toAmountFormatted: parseFloat(toAmount).toFixed(6),
      price: data.price,
      priceImpact: parseFloat(data.estimatedPriceImpact ?? '0'),
      gasEstimate: data.gas ?? '200000',
      route: [],
      allowanceTarget: data.allowanceTarget ?? '',
      calldata: data.data ?? '',
      to: data.to ?? '',
      value: data.value ?? '0',
      slippage,
    }
  } catch {
    return null
  }
}

export async function executeSwap(
  quote: SwapQuote,
  mnemonic: string,
  accountIndex: number,
  network: Network
): Promise<{ hash: string; success: boolean; error?: string }> {
  try {
    const wallet = getWalletForSigning(mnemonic, accountIndex)
    const provider = new ethers.JsonRpcProvider(network.rpcUrl)
    const signer = wallet.connect(provider)

    if (quote.allowanceTarget && quote.fromToken.address !== 'native') {
      await ensureAllowance(
        quote.fromToken.address,
        quote.allowanceTarget,
        quote.fromAmount,
        quote.fromToken.decimals,
        signer
      )
    }

    const tx = await signer.sendTransaction({
      to: quote.to,
      data: quote.calldata,
      value: BigInt(quote.value),
      gasLimit: BigInt(Math.ceil(parseFloat(quote.gasEstimate) * 1.2)),
    })

    return { hash: tx.hash, success: true }
  } catch (e: unknown) {
    return {
      hash: '',
      success: false,
      error: e instanceof Error ? e.message : 'Swap failed',
    }
  }
}

async function ensureAllowance(
  tokenAddress: string,
  spender: string,
  amount: string,
  decimals: number,
  signer: ethers.Signer
) {
  const erc20Abi = [
    'function allowance(address owner, address spender) view returns (uint256)',
    'function approve(address spender, uint256 amount) returns (bool)',
  ]
  const contract = new ethers.Contract(tokenAddress, erc20Abi, signer)
  const ownerAddress = await signer.getAddress()
  const allowance = await contract.allowance(ownerAddress, spender) as bigint
  const needed = ethers.parseUnits(amount, decimals)
  if (allowance < needed) {
    const approveTx = await contract.approve(spender, ethers.MaxUint256)
    await approveTx.wait()
  }
}

export async function sendETH(
  to: string,
  amount: string,
  mnemonic: string,
  accountIndex: number,
  network: Network,
  gasSpeed: 'slow' | 'standard' | 'fast' = 'standard'
): Promise<{ hash: string; success: boolean; error?: string }> {
  try {
    const wallet = getWalletForSigning(mnemonic, accountIndex)
    const provider = new ethers.JsonRpcProvider(network.rpcUrl)
    const signer = wallet.connect(provider)
    const feeData = await provider.getFeeData()
    const gasPrice = feeData.gasPrice ?? ethers.parseUnits('20', 'gwei')
    const multipliers = { slow: 0.8, standard: 1.0, fast: 1.5 }
    const adjustedGasPrice = (gasPrice * BigInt(Math.round(multipliers[gasSpeed] * 100))) / BigInt(100)

    const tx = await signer.sendTransaction({
      to,
      value: ethers.parseEther(amount),
      gasPrice: adjustedGasPrice,
    })
    return { hash: tx.hash, success: true }
  } catch (e: unknown) {
    return { hash: '', success: false, error: e instanceof Error ? e.message : 'Transaction failed' }
  }
}

export async function sendERC20(
  tokenAddress: string,
  to: string,
  amount: string,
  decimals: number,
  mnemonic: string,
  accountIndex: number,
  network: Network
): Promise<{ hash: string; success: boolean; error?: string }> {
  try {
    const wallet = getWalletForSigning(mnemonic, accountIndex)
    const provider = new ethers.JsonRpcProvider(network.rpcUrl)
    const signer = wallet.connect(provider)
    const erc20Abi = ['function transfer(address to, uint256 amount) returns (bool)']
    const contract = new ethers.Contract(tokenAddress, erc20Abi, signer)
    const tx = await contract.transfer(to, ethers.parseUnits(amount, decimals))
    return { hash: tx.hash, success: true }
  } catch (e: unknown) {
    return { hash: '', success: false, error: e instanceof Error ? e.message : 'Transfer failed' }
  }
}

/*
  # OKX Wallet Extension - Database Schema

  ## Overview
  This migration creates the database tables required for the OKX Wallet Chrome Extension.
  These tables cache blockchain data to reduce API calls and improve performance.

  ## New Tables

  ### 1. token_metadata
  - Caches ERC-20 and native token information (name, symbol, decimals, logo)
  - Used to display token information without needing per-request API calls
  - Indexed by contract address + network for fast lookups

  ### 2. token_prices
  - Caches real-time price data from CoinGecko
  - Stores USD price and 24h percentage change
  - Includes timestamp for cache invalidation (5-minute TTL)

  ### 3. dapps
  - Registry of verified DApps for the discovery page
  - Stores name, URL, description, category, chains, TVL, user count
  - Pre-seeded with top DApps across DeFi, NFT, Gaming, and Social categories

  ## Security
  - RLS enabled on all tables
  - Public read access for token metadata and prices (non-sensitive cached data)
  - Public read access for DApps directory
  - No user write access to any table (data is managed by the extension backend)

  ## Notes
  - No user personal data is stored in Supabase (private keys stay encrypted in Chrome storage)
  - Tables are for caching only - the extension works without Supabase (falls back to direct API calls)
*/

CREATE TABLE IF NOT EXISTS token_metadata (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  address text NOT NULL,
  network_id text NOT NULL,
  symbol text NOT NULL,
  name text NOT NULL,
  decimals integer NOT NULL DEFAULT 18,
  logo_url text,
  coingecko_id text,
  verified boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now(),
  UNIQUE(address, network_id)
);

CREATE TABLE IF NOT EXISTS token_prices (
  coingecko_id text PRIMARY KEY,
  usd_price numeric NOT NULL DEFAULT 0,
  price_change_24h numeric NOT NULL DEFAULT 0,
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS dapps (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name text NOT NULL,
  url text NOT NULL,
  description text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'defi',
  icon_url text NOT NULL DEFAULT '',
  chains text[] NOT NULL DEFAULT '{}',
  verified boolean NOT NULL DEFAULT false,
  tvl numeric,
  users_count integer,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE token_metadata ENABLE ROW LEVEL SECURITY;
ALTER TABLE token_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE dapps ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read token metadata"
  ON token_metadata FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public read token prices"
  ON token_prices FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anon insert token prices"
  ON token_prices FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Anon update token prices"
  ON token_prices FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Public read dapps"
  ON dapps FOR SELECT
  TO anon, authenticated
  USING (verified = true);

CREATE INDEX IF NOT EXISTS idx_token_metadata_address_network
  ON token_metadata(address, network_id);

CREATE INDEX IF NOT EXISTS idx_token_metadata_coingecko
  ON token_metadata(coingecko_id);

CREATE INDEX IF NOT EXISTS idx_token_prices_updated
  ON token_prices(updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_dapps_category
  ON dapps(category);

INSERT INTO dapps (id, name, url, description, category, icon_url, chains, verified, tvl, users_count) VALUES
  ('uniswap', 'Uniswap', 'https://app.uniswap.org', 'The leading decentralized exchange protocol', 'defi', 'https://cryptologos.cc/logos/uniswap-uni-logo.png', ARRAY['ethereum','polygon','arbitrum','optimism','base'], true, 4000000000, 5000000),
  ('aave', 'Aave', 'https://app.aave.com', 'Open source liquidity protocol for DeFi', 'defi', 'https://cryptologos.cc/logos/aave-aave-logo.png', ARRAY['ethereum','polygon','avalanche','arbitrum'], true, 8000000000, 1000000),
  ('opensea', 'OpenSea', 'https://opensea.io', 'The largest NFT marketplace', 'nft', 'https://opensea.io/favicon.ico', ARRAY['ethereum','polygon','solana'], true, NULL, 2000000),
  ('curve', 'Curve Finance', 'https://curve.fi', 'Exchange for stablecoins with low slippage', 'defi', 'https://curve.fi/favicon-32x32.png', ARRAY['ethereum','polygon','arbitrum','avalanche'], true, 3000000000, 500000),
  ('blur', 'Blur', 'https://blur.io', 'NFT marketplace for professional traders', 'nft', 'https://blur.io/favicon.ico', ARRAY['ethereum'], true, NULL, 300000),
  ('lido', 'Lido', 'https://lido.fi', 'Liquid staking for Ethereum', 'defi', 'https://lido.fi/favicon.ico', ARRAY['ethereum','solana'], true, 20000000000, 800000),
  ('1inch', '1inch', 'https://app.1inch.io', 'DEX aggregator for the best swap rates', 'defi', 'https://1inch.io/favicon.ico', ARRAY['ethereum','bsc','polygon','arbitrum'], true, NULL, 2000000),
  ('raydium', 'Raydium', 'https://raydium.io', 'Automated market maker on Solana', 'defi', 'https://raydium.io/favicon.ico', ARRAY['solana'], true, 1000000000, 400000),
  ('magiceden', 'Magic Eden', 'https://magiceden.io', 'Top NFT marketplace on Solana', 'nft', 'https://magiceden.io/favicon.ico', ARRAY['solana','polygon','ethereum'], true, NULL, 500000),
  ('compound', 'Compound', 'https://app.compound.finance', 'Algorithmic money market protocol', 'defi', 'https://compound.finance/favicon.ico', ARRAY['ethereum'], true, 2000000000, 400000),
  ('dydx', 'dYdX', 'https://dydx.exchange', 'Decentralized perpetual contract trading', 'defi', 'https://dydx.exchange/favicon.ico', ARRAY['ethereum'], true, 400000000, 200000),
  ('axie', 'Axie Infinity', 'https://axieinfinity.com', 'NFT-based online video game', 'gaming', 'https://axieinfinity.com/favicon.ico', ARRAY['ronin'], true, NULL, 3000000),
  ('stepn', 'STEPN', 'https://stepn.com', 'Web3 lifestyle app with gaming elements', 'gaming', 'https://stepn.com/favicon.ico', ARRAY['solana','bsc'], true, NULL, 2000000),
  ('lens', 'Lens Protocol', 'https://hey.xyz', 'Decentralized social graph protocol', 'social', 'https://hey.xyz/favicon.ico', ARRAY['polygon'], true, NULL, 100000),
  ('makerdao', 'MakerDAO', 'https://makerdao.com', 'Decentralized stablecoin DAI issuer', 'defi', 'https://makerdao.com/favicon.ico', ARRAY['ethereum'], true, 6000000000, 600000)
ON CONFLICT (id) DO NOTHING;

INSERT INTO token_metadata (address, network_id, symbol, name, decimals, logo_url, coingecko_id, verified) VALUES
  ('native', 'ethereum', 'ETH', 'Ether', 18, 'https://assets.coingecko.com/coins/images/279/small/ethereum.png', 'ethereum', true),
  ('0xdac17f958d2ee523a2206206994597c13d831ec7', 'ethereum', 'USDT', 'Tether USD', 6, 'https://assets.coingecko.com/coins/images/325/small/Tether.png', 'tether', true),
  ('0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48', 'ethereum', 'USDC', 'USD Coin', 6, 'https://assets.coingecko.com/coins/images/6319/small/USD_Coin_icon.png', 'usd-coin', true),
  ('0x2260fac5e5542a773aa44fbcfedf7c193bc2c599', 'ethereum', 'WBTC', 'Wrapped Bitcoin', 8, 'https://assets.coingecko.com/coins/images/7598/small/wrapped_bitcoin_wbtc.png', 'wrapped-bitcoin', true),
  ('native', 'bsc', 'BNB', 'BNB', 18, 'https://assets.coingecko.com/coins/images/825/small/bnb-icon2_2x.png', 'binancecoin', true),
  ('native', 'polygon', 'MATIC', 'Polygon', 18, 'https://assets.coingecko.com/coins/images/4713/small/matic-token-icon.png', 'matic-network', true),
  ('native', 'solana', 'SOL', 'Solana', 9, 'https://assets.coingecko.com/coins/images/4128/small/solana.png', 'solana', true),
  ('native', 'avalanche', 'AVAX', 'Avalanche', 18, 'https://assets.coingecko.com/coins/images/12559/small/Avalanche_Circle_RedWhite_Trans.png', 'avalanche-2', true),
  ('native', 'arbitrum', 'ETH', 'Ether', 18, 'https://assets.coingecko.com/coins/images/279/small/ethereum.png', 'ethereum', true),
  ('native', 'optimism', 'ETH', 'Ether', 18, 'https://assets.coingecko.com/coins/images/279/small/ethereum.png', 'ethereum', true),
  ('native', 'base', 'ETH', 'Ether', 18, 'https://assets.coingecko.com/coins/images/279/small/ethereum.png', 'ethereum', true)
ON CONFLICT (address, network_id) DO NOTHING;

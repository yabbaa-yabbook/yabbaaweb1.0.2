/*
  # Create Presale Tables

  1. New Tables
    - `presales` - Presale campaign information
    - `presale_purchases` - Individual purchase records
    - `dex_exchanges` - DEX and exchange information
    
  2. Features
    - Track presale metrics (raised, goal, tiers)
    - Record all purchase transactions
    - Store DEX listing details and prices
    - Referral bonuses tracking
    
  3. Security
    - Enable RLS on all tables
    - Restrict purchases to authenticated users
    - Public read-only access for presale info
    - User can only view their own purchases
*/

-- Create presales table
CREATE TABLE IF NOT EXISTS presales (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  token_symbol text NOT NULL,
  token_price decimal(18, 8) NOT NULL,
  total_supply bigint NOT NULL,
  total_raised decimal(18, 2) DEFAULT 0,
  goal_amount decimal(18, 2) NOT NULL,
  start_date timestamptz NOT NULL,
  end_date timestamptz NOT NULL,
  status text DEFAULT 'active',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create presale_purchases table
CREATE TABLE IF NOT EXISTS presale_purchases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  presale_id uuid NOT NULL REFERENCES presales(id),
  user_id uuid NOT NULL REFERENCES auth.users(id),
  amount decimal(18, 2) NOT NULL,
  currency text NOT NULL,
  tokens_received decimal(18, 8) NOT NULL,
  bonus_percentage integer DEFAULT 0,
  referral_code text,
  referrer_id uuid REFERENCES auth.users(id),
  transaction_hash text,
  status text DEFAULT 'pending',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create dex_exchanges table
CREATE TABLE IF NOT EXISTS dex_exchanges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  chain text NOT NULL,
  token_address text NOT NULL,
  pair_address text NOT NULL,
  liquidity decimal(18, 2) DEFAULT 0,
  current_price decimal(18, 8) NOT NULL,
  trading_volume_24h decimal(18, 2) DEFAULT 0,
  market_cap decimal(18, 2) DEFAULT 0,
  logo_url text,
  url text NOT NULL,
  is_active boolean DEFAULT true,
  launch_date timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE presales ENABLE ROW LEVEL SECURITY;
ALTER TABLE presale_purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE dex_exchanges ENABLE ROW LEVEL SECURITY;

-- Presales policies (public read-only)
CREATE POLICY "Presales are readable by everyone"
  ON presales FOR SELECT
  TO public
  USING (true);

-- Presale purchases policies
CREATE POLICY "Users can view their own purchases"
  ON presale_purchases FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert their own purchases"
  ON presale_purchases FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update their own purchases"
  ON presale_purchases FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- DEX exchanges policies (public read-only)
CREATE POLICY "DEX exchanges are readable by everyone"
  ON dex_exchanges FOR SELECT
  TO public
  USING (true);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_presale_purchases_user_id ON presale_purchases(user_id);
CREATE INDEX IF NOT EXISTS idx_presale_purchases_presale_id ON presale_purchases(presale_id);
CREATE INDEX IF NOT EXISTS idx_presale_purchases_created_at ON presale_purchases(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_dex_exchanges_chain ON dex_exchanges(chain);
CREATE INDEX IF NOT EXISTS idx_dex_exchanges_active ON dex_exchanges(is_active);

-- Insert sample presale data
INSERT INTO presales (
  title,
  description,
  token_symbol,
  token_price,
  total_supply,
  total_raised,
  goal_amount,
  start_date,
  end_date,
  status
) VALUES (
  'Yabbaa Token Presale',
  'Early access to YAB token with special bonuses and benefits',
  'YAB',
  0.0001,
  1000000000,
  2847563.00,
  5000000.00,
  now() - INTERVAL '30 days',
  '2026-03-15 23:59:59',
  'active'
) ON CONFLICT DO NOTHING;

-- Insert sample DEX data
INSERT INTO dex_exchanges (
  name,
  chain,
  token_address,
  pair_address,
  liquidity,
  current_price,
  trading_volume_24h,
  market_cap,
  logo_url,
  url,
  is_active,
  launch_date
) VALUES
  ('Uniswap V3', 'Polygon', '0x...', '0x...', 500000, 0.00015, 100000, 150000000, 'https://uniswap.org/logo.png', 'https://app.uniswap.org', true, now()),
  ('PancakeSwap', 'BSC', '0x...', '0x...', 750000, 0.00014, 150000, 140000000, 'https://pancakeswap.finance/logo.png', 'https://pancakeswap.finance', true, now()),
  ('SushiSwap', 'Polygon', '0x...', '0x...', 400000, 0.00016, 80000, 160000000, 'https://sushi.com/logo.png', 'https://app.sushi.com', true, now())
ON CONFLICT DO NOTHING;

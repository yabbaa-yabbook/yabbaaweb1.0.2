/*
  # Create Presale Tables
  
  1. New Tables
    - `presale_config` - Stores presale configuration (price, goal, dates, etc.)
      - `id` (uuid, primary key)
      - `name` (text) - Presale name
      - `current_price` (numeric) - Current token price
      - `raised` (numeric) - Total amount raised
      - `goal` (numeric) - Fundraising goal
      - `min_purchase` (numeric) - Minimum purchase amount
      - `max_purchase` (numeric) - Maximum purchase amount
      - `start_date` (timestamptz) - Presale start date
      - `end_date` (timestamptz) - Presale end date
      - `total_supply` (numeric) - Total tokens for presale
      - `sold_tokens` (numeric) - Tokens sold
      - `is_active` (boolean) - Whether presale is active
      - `participants` (integer) - Number of participants
      - `created_at`, `updated_at` (timestamptz)
    
    - `presale_purchases` - Stores individual purchases
      - `id` (uuid, primary key)
      - `user_id` (uuid, FK to auth.users)
      - `amount_usd` (numeric) - Amount in USD
      - `payment_method` (text) - ETH, USDT, CARD
      - `tokens_purchased` (numeric) - Base tokens purchased
      - `bonus_percent` (numeric) - Bonus percentage applied
      - `total_tokens` (numeric) - Total tokens including bonus
      - `referral_code` (text) - Referral code used
      - `tx_hash` (text) - Transaction hash
      - `status` (text) - pending, completed, failed
      - `created_at` (timestamptz)
    
    - `presale_bonus_tiers` - Bonus tier configuration
      - `id` (uuid, primary key)
      - `min_amount` (numeric) - Minimum purchase for tier
      - `bonus_percent` (numeric) - Bonus percentage
      - `color` (text) - UI color gradient
      - `is_active` (boolean)
  
  2. Security
    - Enable RLS on all tables
    - Users can read presale_config (public)
    - Users can read bonus_tiers (public)
    - Users can read/insert their own purchases
*/

-- Create presale_config table
CREATE TABLE IF NOT EXISTS presale_config (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL DEFAULT 'YAB Presale',
  current_price numeric NOT NULL DEFAULT 0.0001,
  raised numeric NOT NULL DEFAULT 0,
  goal numeric NOT NULL DEFAULT 5000000,
  min_purchase numeric NOT NULL DEFAULT 100,
  max_purchase numeric DEFAULT 100000,
  start_date timestamptz NOT NULL DEFAULT now(),
  end_date timestamptz NOT NULL DEFAULT (now() + interval '90 days'),
  total_supply numeric NOT NULL DEFAULT 1000000000,
  sold_tokens numeric NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  participants integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create presale_purchases table
CREATE TABLE IF NOT EXISTS presale_purchases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount_usd numeric NOT NULL,
  payment_method text NOT NULL CHECK (payment_method IN ('ETH', 'USDT', 'CARD', 'MATIC')),
  tokens_purchased numeric NOT NULL,
  bonus_percent numeric NOT NULL DEFAULT 0,
  total_tokens numeric NOT NULL,
  referral_code text,
  tx_hash text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
  created_at timestamptz DEFAULT now()
);

-- Create presale_bonus_tiers table
CREATE TABLE IF NOT EXISTS presale_bonus_tiers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  min_amount numeric NOT NULL,
  bonus_percent numeric NOT NULL,
  color text NOT NULL DEFAULT 'from-blue-500 to-cyan-500',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE presale_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE presale_purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE presale_bonus_tiers ENABLE ROW LEVEL SECURITY;

-- Presale config policies (public read)
CREATE POLICY "Anyone can read presale config"
  ON presale_config
  FOR SELECT
  USING (true);

-- Presale purchases policies
CREATE POLICY "Users can read own purchases"
  ON presale_purchases
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own purchases"
  ON presale_purchases
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Bonus tiers policies (public read)
CREATE POLICY "Anyone can read bonus tiers"
  ON presale_bonus_tiers
  FOR SELECT
  USING (true);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_presale_purchases_user_id ON presale_purchases(user_id);
CREATE INDEX IF NOT EXISTS idx_presale_purchases_status ON presale_purchases(status);
CREATE INDEX IF NOT EXISTS idx_presale_purchases_created_at ON presale_purchases(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_presale_bonus_tiers_min_amount ON presale_bonus_tiers(min_amount);

-- Insert initial presale config
INSERT INTO presale_config (
  name, current_price, raised, goal, min_purchase, max_purchase,
  start_date, end_date, total_supply, sold_tokens, is_active, participants
) VALUES (
  'YAB Token Presale',
  0.0001,
  2847563,
  5000000,
  100,
  100000,
  now(),
  '2026-03-15 23:59:59+00',
  1000000000,
  28475630000,
  true,
  12847
);

-- Insert bonus tiers
INSERT INTO presale_bonus_tiers (min_amount, bonus_percent, color, is_active) VALUES
  (500, 5, 'from-blue-500 to-cyan-500', true),
  (1000, 10, 'from-green-500 to-emerald-500', true),
  (5000, 20, 'from-orange-500 to-amber-500', true),
  (10000, 30, 'from-rose-500 to-red-500', true);
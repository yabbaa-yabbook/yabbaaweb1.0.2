/*
  # Create Wallets and Exchange Tables
  
  1. New Tables
    - `wallets` - User wallet information
      - `id` (uuid, primary key)
      - `user_id` (uuid, FK to auth.users)
      - `wallet_type` (text) - real or simulated
      - `balance_usd` (numeric) - USD balance
      - `balance_yab` (numeric) - YAB token balance
      - `balance_eth` (numeric) - ETH balance
      - `balance_matic` (numeric) - MATIC balance
      - `balance_usdt` (numeric) - USDT balance
      - `balance_usdc` (numeric) - USDC balance
      - `balance_btc` (numeric) - BTC balance
      - `created_at`, `updated_at` (timestamptz)
    
    - `exchange_trades` - Trading history
      - `id` (uuid, primary key)
      - `user_id` (uuid, FK to auth.users)
      - `from_token` (text) - Source token
      - `to_token` (text) - Destination token
      - `from_amount` (numeric) - Amount sent
      - `to_amount` (numeric) - Amount received
      - `price` (numeric) - Exchange rate
      - `slippage` (numeric) - Slippage percentage
      - `status` (text) - pending, completed, failed
      - `created_at` (timestamptz)
    
    - `trading_orders` - Open orders
      - `id` (uuid, primary key)
      - `user_id` (uuid, FK to auth.users)
      - `order_type` (text) - limit, market, stop
      - `side` (text) - buy or sell
      - `token_pair` (text) - Trading pair
      - `amount` (numeric) - Order amount
      - `price` (numeric) - Order price
      - `filled_amount` (numeric) - Amount filled
      - `status` (text) - open, filled, cancelled
      - `created_at`, `updated_at` (timestamptz)
  
  2. Security
    - Enable RLS on all tables
    - Users can read/write their own records
*/

-- Create wallets table
CREATE TABLE IF NOT EXISTS wallets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  wallet_type text NOT NULL DEFAULT 'simulated' CHECK (wallet_type IN ('real', 'simulated')),
  balance_usd numeric NOT NULL DEFAULT 10000,
  balance_yab numeric NOT NULL DEFAULT 0,
  balance_eth numeric NOT NULL DEFAULT 0,
  balance_matic numeric NOT NULL DEFAULT 0,
  balance_usdt numeric NOT NULL DEFAULT 0,
  balance_usdc numeric NOT NULL DEFAULT 0,
  balance_btc numeric NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, wallet_type)
);

-- Create exchange_trades table
CREATE TABLE IF NOT EXISTS exchange_trades (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  from_token text NOT NULL,
  to_token text NOT NULL,
  from_amount numeric NOT NULL,
  to_amount numeric NOT NULL,
  price numeric NOT NULL,
  slippage numeric NOT NULL DEFAULT 0.5,
  status text NOT NULL DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at timestamptz DEFAULT now()
);

-- Create trading_orders table
CREATE TABLE IF NOT EXISTS trading_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  order_type text NOT NULL CHECK (order_type IN ('limit', 'market', 'stop')),
  side text NOT NULL CHECK (side IN ('buy', 'sell')),
  token_pair text NOT NULL,
  amount numeric NOT NULL,
  price numeric NOT NULL,
  filled_amount numeric NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'filled', 'partially_filled', 'cancelled')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE exchange_trades ENABLE ROW LEVEL SECURITY;
ALTER TABLE trading_orders ENABLE ROW LEVEL SECURITY;

-- Wallets policies
CREATE POLICY "Users can read own wallets"
  ON wallets
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own wallets"
  ON wallets
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own wallets"
  ON wallets
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Exchange trades policies
CREATE POLICY "Users can read own trades"
  ON exchange_trades
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own trades"
  ON exchange_trades
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Trading orders policies
CREATE POLICY "Users can read own orders"
  ON trading_orders
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own orders"
  ON trading_orders
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own orders"
  ON trading_orders
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_wallets_user_id ON wallets(user_id);
CREATE INDEX IF NOT EXISTS idx_wallets_wallet_type ON wallets(wallet_type);
CREATE INDEX IF NOT EXISTS idx_exchange_trades_user_id ON exchange_trades(user_id);
CREATE INDEX IF NOT EXISTS idx_exchange_trades_created_at ON exchange_trades(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_trading_orders_user_id ON trading_orders(user_id);
CREATE INDEX IF NOT EXISTS idx_trading_orders_status ON trading_orders(status);

-- Insert initial simulated wallet for existing users
INSERT INTO wallets (user_id, wallet_type, balance_usd, balance_yab, balance_eth, balance_matic, balance_usdt, balance_usdc, balance_btc)
SELECT 
  id,
  'simulated',
  10000,
  0,
  0.5,
  100,
  1000,
  1000,
  0.01
FROM auth.users
WHERE NOT EXISTS (
  SELECT 1 FROM wallets WHERE wallets.user_id = auth.users.id AND wallets.wallet_type = 'simulated'
);
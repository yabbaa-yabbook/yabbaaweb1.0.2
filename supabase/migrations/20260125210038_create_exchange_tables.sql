/*
  # Create Exchange Tables

  1. New Tables
    - `exchange_trades`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `from_token` (text) - Token being sold
      - `to_token` (text) - Token being bought
      - `from_amount` (numeric) - Amount of token being sold
      - `to_amount` (numeric) - Amount of token being bought
      - `price` (numeric) - Exchange rate at the time of trade
      - `slippage` (numeric) - Slippage tolerance percentage
      - `status` (text) - Trade status (pending, completed, failed)
      - `tx_hash` (text, nullable) - Blockchain transaction hash
      - `created_at` (timestamptz)
      
  2. Security
    - Enable RLS on `exchange_trades` table
    - Add policies for authenticated users to:
      - Read their own trades
      - Create new trades
*/

CREATE TABLE IF NOT EXISTS exchange_trades (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  from_token text NOT NULL,
  to_token text NOT NULL,
  from_amount numeric NOT NULL CHECK (from_amount > 0),
  to_amount numeric NOT NULL CHECK (to_amount > 0),
  price numeric NOT NULL CHECK (price > 0),
  slippage numeric DEFAULT 0.5 CHECK (slippage >= 0 AND slippage <= 100),
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  tx_hash text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE exchange_trades ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own trades"
  ON exchange_trades
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own trades"
  ON exchange_trades
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_exchange_trades_user_id ON exchange_trades(user_id);
CREATE INDEX IF NOT EXISTS idx_exchange_trades_created_at ON exchange_trades(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_exchange_trades_status ON exchange_trades(status);

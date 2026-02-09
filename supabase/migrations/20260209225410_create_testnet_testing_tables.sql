/*
  # Create Testnet Testing Tables

  1. New Tables
    - `testnet_tests`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `test_type` (text) - Type of test (transfer, staking, unstaking, etc)
      - `status` (text) - success, error, pending
      - `message` (text) - Result message
      - `tx_hash` (text) - Transaction hash
      - `contract_address` (text) - Contract being tested
      - `amount` (numeric) - Amount involved in test
      - `gas_used` (bigint) - Gas used
      - `created_at` (timestamptz)
    
    - `mainnet_deployment_checklist`
      - `id` (uuid, primary key)
      - `task` (text) - Task description
      - `category` (text) - pre_deployment, deployment, post_deployment
      - `completed` (boolean)
      - `completed_by` (uuid, foreign key to auth.users)
      - `completed_at` (timestamptz)
      - `notes` (text)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users

  3. Indexes
    - Add indexes for common queries
*/

-- Create testnet_tests table
CREATE TABLE IF NOT EXISTS testnet_tests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  test_type text NOT NULL,
  status text NOT NULL CHECK (status IN ('success', 'error', 'pending')),
  message text NOT NULL,
  tx_hash text,
  contract_address text,
  amount numeric DEFAULT 0,
  gas_used bigint,
  created_at timestamptz DEFAULT now()
);

-- Create mainnet_deployment_checklist table
CREATE TABLE IF NOT EXISTS mainnet_deployment_checklist (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task text NOT NULL,
  category text NOT NULL CHECK (category IN ('pre_deployment', 'deployment', 'post_deployment')),
  completed boolean DEFAULT false,
  completed_by uuid REFERENCES auth.users(id),
  completed_at timestamptz,
  notes text,
  priority integer DEFAULT 1,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE testnet_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE mainnet_deployment_checklist ENABLE ROW LEVEL SECURITY;

-- RLS Policies for testnet_tests
CREATE POLICY "Users can view own tests"
  ON testnet_tests FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own tests"
  ON testnet_tests FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for mainnet_deployment_checklist
CREATE POLICY "Authenticated users can view checklist"
  ON mainnet_deployment_checklist FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admin users can update checklist"
  ON mainnet_deployment_checklist FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

CREATE POLICY "Admin users can insert checklist items"
  ON mainnet_deployment_checklist FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_testnet_tests_user_id ON testnet_tests(user_id);
CREATE INDEX IF NOT EXISTS idx_testnet_tests_created_at ON testnet_tests(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_testnet_tests_status ON testnet_tests(status);
CREATE INDEX IF NOT EXISTS idx_mainnet_checklist_category ON mainnet_deployment_checklist(category);
CREATE INDEX IF NOT EXISTS idx_mainnet_checklist_completed ON mainnet_deployment_checklist(completed);

-- Insert default checklist items
INSERT INTO mainnet_deployment_checklist (task, category, priority) VALUES
  -- Pre-deployment
  ('Complete all testnet tests successfully', 'pre_deployment', 1),
  ('Security audit completed', 'pre_deployment', 1),
  ('Legal compliance review done', 'pre_deployment', 1),
  ('Tokenomics finalized and reviewed', 'pre_deployment', 2),
  ('Marketing materials prepared', 'pre_deployment', 2),
  ('Website fully functional', 'pre_deployment', 2),
  ('Whitepaper published', 'pre_deployment', 2),
  ('Social media accounts active', 'pre_deployment', 3),
  ('Community established', 'pre_deployment', 3),
  ('Exchange listings planned', 'pre_deployment', 3),
  ('Liquidity strategy defined', 'pre_deployment', 1),
  ('Multi-sig wallet setup', 'pre_deployment', 1),
  ('Team wallets prepared', 'pre_deployment', 2),
  
  -- Deployment
  ('Deploy Token contract to mainnet', 'deployment', 1),
  ('Deploy Staking contract to mainnet', 'deployment', 1),
  ('Deploy Timelock contract to mainnet', 'deployment', 1),
  ('Verify contracts on PolygonScan', 'deployment', 1),
  ('Transfer ownership to multi-sig', 'deployment', 1),
  ('Add initial liquidity', 'deployment', 2),
  ('Configure tax rates', 'deployment', 2),
  ('Test all functions on mainnet', 'deployment', 1),
  
  -- Post-deployment
  ('Announce launch on social media', 'post_deployment', 1),
  ('Submit to CoinGecko', 'post_deployment', 2),
  ('Submit to CoinMarketCap', 'post_deployment', 2),
  ('Update website with contract addresses', 'post_deployment', 1),
  ('Monitor contract for 24 hours', 'post_deployment', 1),
  ('Distribute tokens to team', 'post_deployment', 3),
  ('Start marketing campaign', 'post_deployment', 2),
  ('Engage with community', 'post_deployment', 2),
  ('Apply for exchange listings', 'post_deployment', 3)
ON CONFLICT DO NOTHING;

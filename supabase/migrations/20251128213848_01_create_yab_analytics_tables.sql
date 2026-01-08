/*
  # YAB Token Analytics & Governance

  1. New Tables
    - `token_metrics`: Günlük token istatistikleri (toplam arz, yakılan token, holder sayısı)
    - `holder_analytics`: Holder'lar ve dağılımı
    - `staking_data`: Staking ve reward bilgileri
    - `governance_proposals`: Community oylaması için öneriler
    - `burn_history`: Token yakma olayları
    - `tax_history`: Vergi değişiklikleri

  2. Security
    - Enable RLS on all tables
    - Public read access for analytics
    - Admin-only write access
*/

-- Token Metrics Table
CREATE TABLE IF NOT EXISTS token_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  timestamp timestamptz DEFAULT now(),
  total_supply bigint NOT NULL,
  burned_tokens bigint NOT NULL DEFAULT 0,
  total_holders int NOT NULL DEFAULT 0,
  circulating_supply bigint NOT NULL,
  market_cap_usd decimal(20, 2),
  burn_rate_percent decimal(5, 2) DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Holder Analytics Table
CREATE TABLE IF NOT EXISTS holder_analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_address text UNIQUE NOT NULL,
  balance bigint NOT NULL,
  percentage_of_supply decimal(10, 6) NOT NULL,
  holder_rank int NOT NULL,
  is_staking boolean DEFAULT false,
  staked_amount bigint DEFAULT 0,
  joined_date timestamptz DEFAULT now(),
  last_updated timestamptz DEFAULT now()
);

-- Staking Data Table
CREATE TABLE IF NOT EXISTS staking_data (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_address text UNIQUE NOT NULL,
  staked_amount bigint NOT NULL,
  reward_earned bigint DEFAULT 0,
  apy_percent decimal(10, 2) DEFAULT 0,
  stake_start_date timestamptz DEFAULT now(),
  last_reward_claim timestamptz,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Burn History Table
CREATE TABLE IF NOT EXISTS burn_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  amount bigint NOT NULL,
  burn_type text NOT NULL,
  transaction_hash text UNIQUE,
  burned_by text,
  timestamp timestamptz DEFAULT now()
);

-- Tax History Table
CREATE TABLE IF NOT EXISTS tax_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  previous_tax_rate decimal(10, 2) NOT NULL,
  new_tax_rate decimal(10, 2) NOT NULL,
  changed_by text NOT NULL,
  change_reason text,
  timestamp timestamptz DEFAULT now()
);

-- Governance Proposals Table
CREATE TABLE IF NOT EXISTS governance_proposals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  proposal_type text NOT NULL,
  status text DEFAULT 'active',
  votes_for int DEFAULT 0,
  votes_against int DEFAULT 0,
  created_by text NOT NULL,
  created_at timestamptz DEFAULT now(),
  ends_at timestamptz NOT NULL,
  execution_status text DEFAULT 'pending'
);

-- Enable RLS
ALTER TABLE token_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE holder_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE staking_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE burn_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE tax_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE governance_proposals ENABLE ROW LEVEL SECURITY;

-- Public read policies for analytics
CREATE POLICY "Token metrics publicly readable"
  ON token_metrics FOR SELECT
  USING (true);

CREATE POLICY "Holder analytics publicly readable"
  ON holder_analytics FOR SELECT
  USING (true);

CREATE POLICY "Staking data publicly readable"
  ON staking_data FOR SELECT
  USING (true);

CREATE POLICY "Burn history publicly readable"
  ON burn_history FOR SELECT
  USING (true);

CREATE POLICY "Tax history publicly readable"
  ON tax_history FOR SELECT
  USING (true);

CREATE POLICY "Governance proposals publicly readable"
  ON governance_proposals FOR SELECT
  USING (true);

-- Indexes for performance
CREATE INDEX idx_token_metrics_timestamp ON token_metrics(timestamp DESC);
CREATE INDEX idx_holder_analytics_rank ON holder_analytics(holder_rank ASC);
CREATE INDEX idx_staking_data_active ON staking_data(is_active);
CREATE INDEX idx_burn_history_timestamp ON burn_history(timestamp DESC);
CREATE INDEX idx_governance_proposals_status ON governance_proposals(status);

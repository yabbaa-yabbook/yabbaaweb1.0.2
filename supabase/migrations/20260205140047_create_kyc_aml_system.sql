/*
  # KYC/AML System Implementation

  1. New Tables
    - `kyc_verifications` - Stores KYC verification records
    - `kyc_documents` - Stores uploaded KYC documents
    - `aml_checks` - AML screening results
    - `kyc_audit_log` - Complete audit trail

  2. Security
    - RLS enabled on all tables
    - Admin-only access to sensitive data
    - Audit logging

  3. Compliance Features
    - Multi-tier verification levels
    - Document expiration tracking
    - Automatic re-verification triggers
    - Watchlist screening integration
*/

-- KYC Verification Status Enum
DO $$ BEGIN
  CREATE TYPE kyc_status AS ENUM (
    'not_started',
    'pending',
    'under_review',
    'approved',
    'rejected',
    'expired',
    'requires_resubmission'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Verification Tier Enum
DO $$ BEGIN
  CREATE TYPE verification_tier AS ENUM (
    'tier_0',
    'tier_1',
    'tier_2',
    'tier_3'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Document Type Enum
DO $$ BEGIN
  CREATE TYPE document_type AS ENUM (
    'passport',
    'drivers_license',
    'national_id',
    'residence_permit',
    'utility_bill',
    'bank_statement',
    'selfie',
    'other'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- AML Risk Level Enum
DO $$ BEGIN
  CREATE TYPE risk_level AS ENUM (
    'low',
    'medium',
    'high',
    'critical'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Create KYC Verifications Table
CREATE TABLE IF NOT EXISTS kyc_verifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  status kyc_status DEFAULT 'not_started' NOT NULL,
  tier verification_tier DEFAULT 'tier_0' NOT NULL,
  first_name text,
  last_name text,
  date_of_birth date,
  nationality text,
  country_of_residence text,
  address_line1 text,
  address_line2 text,
  city text,
  state_province text,
  postal_code text,
  phone_number text,
  phone_verified boolean DEFAULT false,
  email_verified boolean DEFAULT false,
  verification_method text,
  provider text,
  provider_reference_id text,
  verification_score integer,
  reviewed_by uuid REFERENCES auth.users(id),
  reviewed_at timestamptz,
  rejection_reason text,
  submitted_at timestamptz,
  approved_at timestamptz,
  expires_at timestamptz,
  next_review_date timestamptz,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  CONSTRAINT valid_dates CHECK (
    (approved_at IS NULL OR approved_at >= submitted_at) AND
    (expires_at IS NULL OR expires_at > approved_at)
  )
);

-- Create KYC Documents Table
CREATE TABLE IF NOT EXISTS kyc_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  verification_id uuid REFERENCES kyc_verifications(id) ON DELETE CASCADE NOT NULL,
  document_type document_type NOT NULL,
  document_number text,
  issuing_country text,
  issue_date date,
  expiry_date date,
  file_url text NOT NULL,
  file_size integer,
  file_type text,
  file_hash text,
  status kyc_status DEFAULT 'pending' NOT NULL,
  reviewed_by uuid REFERENCES auth.users(id),
  reviewed_at timestamptz,
  rejection_reason text,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  CONSTRAINT valid_expiry CHECK (expiry_date IS NULL OR expiry_date > issue_date)
);

-- Create AML Checks Table
CREATE TABLE IF NOT EXISTS aml_checks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  verification_id uuid REFERENCES kyc_verifications(id) ON DELETE CASCADE,
  check_type text NOT NULL,
  provider text NOT NULL,
  provider_reference_id text,
  risk_level risk_level DEFAULT 'low' NOT NULL,
  risk_score integer,
  risk_factors jsonb DEFAULT '[]'::jsonb,
  pep_match boolean DEFAULT false,
  sanctions_match boolean DEFAULT false,
  adverse_media_match boolean DEFAULT false,
  watchlist_matches jsonb DEFAULT '[]'::jsonb,
  passed boolean NOT NULL,
  summary text,
  detailed_results jsonb,
  reviewed_by uuid REFERENCES auth.users(id),
  reviewed_at timestamptz,
  review_notes text,
  checked_at timestamptz DEFAULT now() NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  CONSTRAINT valid_risk_score CHECK (risk_score >= 0 AND risk_score <= 100)
);

-- Create KYC Audit Log Table
CREATE TABLE IF NOT EXISTS kyc_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  verification_id uuid REFERENCES kyc_verifications(id) ON DELETE CASCADE,
  action text NOT NULL,
  actor_id uuid REFERENCES auth.users(id),
  actor_role text,
  old_status kyc_status,
  new_status kyc_status,
  changes jsonb,
  reason text,
  ip_address inet,
  user_agent text,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create Indexes
CREATE INDEX IF NOT EXISTS idx_kyc_verifications_user_id ON kyc_verifications(user_id);
CREATE INDEX IF NOT EXISTS idx_kyc_verifications_status ON kyc_verifications(status);
CREATE INDEX IF NOT EXISTS idx_kyc_verifications_tier ON kyc_verifications(tier);
CREATE INDEX IF NOT EXISTS idx_kyc_documents_verification_id ON kyc_documents(verification_id);
CREATE INDEX IF NOT EXISTS idx_aml_checks_user_id ON aml_checks(user_id);
CREATE INDEX IF NOT EXISTS idx_kyc_audit_log_user_id ON kyc_audit_log(user_id);

-- Enable RLS
ALTER TABLE kyc_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE kyc_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE aml_checks ENABLE ROW LEVEL SECURITY;
ALTER TABLE kyc_audit_log ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own KYC"
  ON kyc_verifications FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own KYC"
  ON kyc_verifications FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own pending KYC"
  ON kyc_verifications FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id AND status IN ('not_started', 'pending', 'requires_resubmission'))
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all KYC"
  ON kyc_verifications FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid() AND user_profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update all KYC"
  ON kyc_verifications FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid() AND user_profiles.role = 'admin'
    )
  );

CREATE POLICY "Users can view own documents"
  ON kyc_documents FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM kyc_verifications
      WHERE kyc_verifications.id = kyc_documents.verification_id
      AND kyc_verifications.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can upload own documents"
  ON kyc_documents FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM kyc_verifications
      WHERE kyc_verifications.id = kyc_documents.verification_id
      AND kyc_verifications.user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can view all documents"
  ON kyc_documents FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid() AND user_profiles.role = 'admin'
    )
  );

CREATE POLICY "Users can view own AML checks"
  ON aml_checks FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all AML checks"
  ON aml_checks FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid() AND user_profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can view audit logs"
  ON kyc_audit_log FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid() AND user_profiles.role = 'admin'
    )
  );

CREATE POLICY "System can insert audit logs"
  ON kyc_audit_log FOR INSERT
  TO authenticated
  WITH CHECK (true);
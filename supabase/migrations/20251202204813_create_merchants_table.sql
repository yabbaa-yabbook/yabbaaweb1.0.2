/*
  # Merchant Registration System

  1. New Tables
    - merchants: Business information and registration data
      - id (uuid, primary key)
      - business_name (text): Business name
      - owner_name (text): Owner name
      - email (text, unique): Contact email
      - phone (text): Phone number
      - category (text): Business category
      - address (text): Street address
      - city (text): City
      - postal_code (text): Postal code
      - description (text): Business description
      - website (text): Website URL
      - wallet_address (text, unique): YAB payment wallet
      - status (text): Approval status
      - rating (decimal): Business rating
      - hours (text): Operating hours
      - lat (decimal): Latitude
      - lng (decimal): Longitude

  2. Security
    - Enable RLS
    - Public read for approved merchants
    - Anyone can submit applications
    - Owners can update their data
*/

CREATE TABLE IF NOT EXISTS merchants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_name text NOT NULL,
  owner_name text NOT NULL,
  email text UNIQUE NOT NULL,
  phone text NOT NULL,
  category text NOT NULL,
  address text NOT NULL,
  city text NOT NULL,
  postal_code text,
  description text,
  website text,
  wallet_address text UNIQUE,
  status text DEFAULT 'pending',
  rating decimal(3, 2) DEFAULT 0,
  hours text,
  lat decimal(10, 8),
  lng decimal(11, 8),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE merchants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Approved merchants publicly readable"
  ON merchants FOR SELECT
  USING (status = 'approved');

CREATE POLICY "Anyone can submit merchant application"
  ON merchants FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Owners can update their merchant"
  ON merchants FOR UPDATE
  USING (email = current_setting('request.jwt.claims', true)::json->>'email')
  WITH CHECK (email = current_setting('request.jwt.claims', true)::json->>'email');

CREATE INDEX idx_merchants_status ON merchants(status);
CREATE INDEX idx_merchants_city ON merchants(city);
CREATE INDEX idx_merchants_category ON merchants(category);
CREATE INDEX idx_merchants_created_at ON merchants(created_at DESC);
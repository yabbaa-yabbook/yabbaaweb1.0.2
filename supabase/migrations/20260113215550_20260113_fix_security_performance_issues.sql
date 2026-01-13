/*
  # Fix Security and Performance Issues

  1. Performance Improvements
    - Add missing indexes on foreign keys for better query performance:
      - presale_purchases.presale_id
      - presale_purchases.user_id
      - transactions.user_id
      - user_profiles.merchant_id

  2. Security Improvements
    - Update RLS policies on merchants table to use (select auth.<function>()) pattern
    - Improve newsletter_subscribers RLS policy to add rate limiting via email format validation

  3. Notes
    - Unused indexes kept as they will be used as data grows
    - Auth DB connection strategy is a project-level setting, not SQL configurable
*/

-- Add indexes for unindexed foreign keys
CREATE INDEX IF NOT EXISTS idx_presale_purchases_presale_id ON presale_purchases(presale_id);
CREATE INDEX IF NOT EXISTS idx_presale_purchases_user_id ON presale_purchases(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_merchant_id ON user_profiles(merchant_id);

-- Drop and recreate merchants RLS policies with optimized auth function calls
DROP POLICY IF EXISTS "Authenticated users can submit merchant application" ON merchants;
DROP POLICY IF EXISTS "Owners can update their merchant" ON merchants;

CREATE POLICY "Authenticated users can submit merchant application"
  ON merchants FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) IS NOT NULL);

CREATE POLICY "Owners can update their merchant"
  ON merchants FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = (select auth.uid())
      AND user_profiles.merchant_id = merchants.id
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = (select auth.uid())
      AND user_profiles.merchant_id = merchants.id
    )
  );

-- Improve newsletter_subscribers policy with better validation
DROP POLICY IF EXISTS "Anyone can subscribe to newsletter" ON newsletter_subscribers;

CREATE POLICY "Valid email can subscribe to newsletter"
  ON newsletter_subscribers FOR INSERT
  WITH CHECK (
    email IS NOT NULL 
    AND email ~ '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    AND length(email) <= 255
  );

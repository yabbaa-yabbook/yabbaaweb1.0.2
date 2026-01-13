/*
  # Fix Security and Performance Issues

  1. Performance Improvements
    - Add missing index for user_profiles.merchant_id foreign key
    - Optimize RLS policies to use (select auth.uid()) for better performance
    - Set immutable search_path for update_updated_at_column function

  2. Changes Made
    - Added index: idx_user_profiles_merchant_id
    - Updated all RLS policies to cache auth.uid() with subquery pattern
    - Fixed function search_path to be immutable

  3. Security
    - All policies remain restrictive and secure
    - Performance optimized without compromising security
*/

-- Add missing index for foreign key
CREATE INDEX IF NOT EXISTS idx_user_profiles_merchant_id ON user_profiles(merchant_id);

-- Drop and recreate RLS policies with optimized auth.uid() calls
-- user_profiles policies
DROP POLICY IF EXISTS "Users can insert their own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON user_profiles;

CREATE POLICY "Users can insert their own profile"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = id);

CREATE POLICY "Users can update their own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = id)
  WITH CHECK ((select auth.uid()) = id);

-- transactions policies
DROP POLICY IF EXISTS "Users can view their own transactions" ON transactions;
DROP POLICY IF EXISTS "Users can insert their own transactions" ON transactions;

CREATE POLICY "Users can view their own transactions"
  ON transactions FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert their own transactions"
  ON transactions FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

-- user_balances policies
DROP POLICY IF EXISTS "Users can view their own balance" ON user_balances;
DROP POLICY IF EXISTS "Users can update their own balance" ON user_balances;
DROP POLICY IF EXISTS "Users can insert their own balance" ON user_balances;

CREATE POLICY "Users can view their own balance"
  ON user_balances FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can update their own balance"
  ON user_balances FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert their own balance"
  ON user_balances FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

-- merchants policy (keeping email check but optimizing)
DROP POLICY IF EXISTS "Owners can update their merchant" ON merchants;

CREATE POLICY "Owners can update their merchant"
  ON merchants FOR UPDATE
  USING (email = (select current_setting('request.jwt.claims', true)::json->>'email'))
  WITH CHECK (email = (select current_setting('request.jwt.claims', true)::json->>'email'));

-- Recreate function with immutable search_path
DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE;

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql
SET search_path = public, pg_temp;

-- Recreate trigger for user_profiles
DROP TRIGGER IF EXISTS update_user_profiles_updated_at ON user_profiles;

CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

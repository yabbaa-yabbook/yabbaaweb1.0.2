/*
  # Fix Security Issues - Unused Indexes and RLS Policies

  1. Drop Unused Indexes
    - `idx_website_versions_active` on website_versions
    - `idx_user_transactions_user_id` on user_transactions
    - `idx_user_transactions_created_at` on user_transactions
    - `idx_user_activity_log_user_id` on user_activity_log
    - `idx_user_activity_log_created_at` on user_activity_log
    - `idx_user_profiles_referral_code` on user_profiles
    - `idx_user_profiles_referred_by` on user_profiles

  2. Fix Multiple Permissive Policies on website_versions
    - Drop overlapping SELECT policies
    - Create a single consolidated SELECT policy for public access to active versions

  3. Fix Function Search Path
    - Alter `event_trigger_fn` to use immutable search_path

  4. Fix RLS Policies with Always True Conditions
    - Remove INSERT/UPDATE policies that allow unrestricted access
    - Website versions should only be managed via service role (admin operations)

  5. Security Notes
    - All changes improve security posture
    - Website versions INSERT/UPDATE/DELETE now require service role
    - Users can only view active website versions
*/

-- 1. Drop unused indexes
DROP INDEX IF EXISTS idx_website_versions_active;
DROP INDEX IF EXISTS idx_user_transactions_user_id;
DROP INDEX IF EXISTS idx_user_transactions_created_at;
DROP INDEX IF EXISTS idx_user_activity_log_user_id;
DROP INDEX IF EXISTS idx_user_activity_log_created_at;
DROP INDEX IF EXISTS idx_user_profiles_referral_code;
DROP INDEX IF EXISTS idx_user_profiles_referred_by;

-- 2. Fix multiple permissive policies on website_versions for SELECT
DROP POLICY IF EXISTS "Anyone can view active website versions" ON website_versions;
DROP POLICY IF EXISTS "Authenticated users can view all versions" ON website_versions;

CREATE POLICY "Public can view active website versions"
  ON website_versions
  FOR SELECT
  TO public
  USING (is_active = true);

-- 3. Fix function search_path to be immutable
CREATE OR REPLACE FUNCTION public.event_trigger_fn()
RETURNS event_trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Placeholder function for event triggers
  NULL;
END;
$$;

-- 4. Fix RLS policies that allow unrestricted access
-- Remove policies that bypass RLS - website_versions should be managed via service role only
DROP POLICY IF EXISTS "Authenticated users can insert versions" ON website_versions;
DROP POLICY IF EXISTS "Authenticated users can update versions" ON website_versions;
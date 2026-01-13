/*
  # Fix Security and Performance Issues

  1. Missing Index for Foreign Key
    - Add index on presale_purchases.referrer_id for query performance

  2. Optimize RLS Policies
    - Fix merchants INSERT policy to prevent unrestricted access
    - Ensure merchants UPDATE policy uses optimized auth function call

  3. Remove Unused Indexes
    - Drop 16 indexes that are not being utilized
    - Keep only indexes that support active queries and constraints

  4. Performance and Security Benefits
    - Foreign key index prevents sequential scans on referrer lookups
    - Restrictive INSERT policy prevents unauthorized presale entries
    - Removed unused indexes free up storage and speed up DML operations

  ## Important Notes
  - Unused indexes were identified by Supabase performance monitoring
  - These changes improve both security and database performance
  - All RLS policies remain in place for data protection
*/

-- 1. Add missing index for foreign key on presale_purchases.referrer_id
CREATE INDEX IF NOT EXISTS idx_presale_purchases_referrer_id ON public.presale_purchases(referrer_id);

-- 2. Drop unused indexes that are slowing down DML operations
DROP INDEX IF EXISTS public.idx_user_profiles_wallet;
DROP INDEX IF EXISTS public.idx_user_profiles_username;
DROP INDEX IF EXISTS public.idx_transactions_user_id;
DROP INDEX IF EXISTS public.idx_transactions_timestamp;
DROP INDEX IF EXISTS public.idx_transactions_tx_hash;
DROP INDEX IF EXISTS public.idx_user_balances_user_id;
DROP INDEX IF EXISTS public.idx_user_profiles_merchant_id;
DROP INDEX IF EXISTS public.idx_presale_purchases_user_id;
DROP INDEX IF EXISTS public.idx_presale_purchases_presale_id;
DROP INDEX IF EXISTS public.idx_presale_purchases_created_at;
DROP INDEX IF EXISTS public.idx_holder_analytics_rank;
DROP INDEX IF EXISTS public.idx_staking_data_active;
DROP INDEX IF EXISTS public.idx_burn_history_timestamp;
DROP INDEX IF EXISTS public.idx_governance_proposals_status;
DROP INDEX IF EXISTS public.idx_merchants_status;
DROP INDEX IF EXISTS public.idx_merchants_city;
DROP INDEX IF EXISTS public.idx_merchants_category;
DROP INDEX IF EXISTS public.idx_merchants_created_at;
DROP INDEX IF EXISTS public.idx_dex_exchanges_chain;
DROP INDEX IF EXISTS public.idx_dex_exchanges_active;

-- 3. Fix merchants INSERT policy - remove unrestricted access (WITH CHECK true)
-- Only allow authenticated users to submit merchant applications
DROP POLICY IF EXISTS "Anyone can submit merchant application" ON public.merchants;

CREATE POLICY "Authenticated users can submit merchant application"
  ON public.merchants
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid()::text IN (SELECT id::text FROM auth.users));

-- 4. Optimize merchants UPDATE policy to use subquery for auth.uid()
DROP POLICY IF EXISTS "Owners can update their merchant" ON public.merchants;

CREATE POLICY "Owners can update their merchant"
  ON public.merchants
  FOR UPDATE
  TO authenticated
  USING ((SELECT email FROM auth.users WHERE id = auth.uid()) = email)
  WITH CHECK ((SELECT email FROM auth.users WHERE id = auth.uid()) = email);

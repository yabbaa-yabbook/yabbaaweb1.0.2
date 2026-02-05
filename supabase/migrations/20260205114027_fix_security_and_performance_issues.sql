/*
  # Security and Performance Fixes

  This migration addresses critical security and performance issues:

  ## 1. Missing Foreign Key Indexes
  - Add indexes for user_activity_log.user_id
  - Add indexes for user_profiles.referred_by
  - Add indexes for user_transactions.user_id
  
  ## 2. RLS Policy Optimization
  - Replace auth.uid() with (select auth.uid()) in all policies
  - Prevents re-evaluation for each row, improving performance
  - Affects: presale_purchases, wallets, exchange_trades, trading_orders, user_notifications
  
  ## 3. Function Security Hardening
  - Add SET search_path to all SECURITY DEFINER functions
  - Prevents search_path injection attacks
  - Affects: 10 functions
  
  ## 4. Performance Impact
  - Significantly improved query performance at scale
  - Enhanced security posture
  - Better index coverage
*/

-- ============================================================
-- SECTION 1: Add Missing Foreign Key Indexes
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_user_activity_log_user_id 
  ON user_activity_log(user_id);

CREATE INDEX IF NOT EXISTS idx_user_profiles_referred_by 
  ON user_profiles(referred_by);

CREATE INDEX IF NOT EXISTS idx_user_transactions_user_id 
  ON user_transactions(user_id);

-- ============================================================
-- SECTION 2: Optimize RLS Policies - presale_purchases
-- ============================================================

DROP POLICY IF EXISTS "Users can read own purchases" ON presale_purchases;
CREATE POLICY "Users can read own purchases"
  ON presale_purchases FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can insert own purchases" ON presale_purchases;
CREATE POLICY "Users can insert own purchases"
  ON presale_purchases FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

-- ============================================================
-- SECTION 3: Optimize RLS Policies - wallets
-- ============================================================

DROP POLICY IF EXISTS "Users can read own wallets" ON wallets;
CREATE POLICY "Users can read own wallets"
  ON wallets FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can insert own wallets" ON wallets;
CREATE POLICY "Users can insert own wallets"
  ON wallets FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can update own wallets" ON wallets;
CREATE POLICY "Users can update own wallets"
  ON wallets FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

-- ============================================================
-- SECTION 4: Optimize RLS Policies - exchange_trades
-- ============================================================

DROP POLICY IF EXISTS "Users can read own trades" ON exchange_trades;
CREATE POLICY "Users can read own trades"
  ON exchange_trades FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can insert own trades" ON exchange_trades;
CREATE POLICY "Users can insert own trades"
  ON exchange_trades FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

-- ============================================================
-- SECTION 5: Optimize RLS Policies - trading_orders
-- ============================================================

DROP POLICY IF EXISTS "Users can read own orders" ON trading_orders;
CREATE POLICY "Users can read own orders"
  ON trading_orders FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can insert own orders" ON trading_orders;
CREATE POLICY "Users can insert own orders"
  ON trading_orders FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can update own orders" ON trading_orders;
CREATE POLICY "Users can update own orders"
  ON trading_orders FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

-- ============================================================
-- SECTION 6: Optimize RLS Policies - user_notifications
-- ============================================================

DROP POLICY IF EXISTS "Users can view own notifications" ON user_notifications;
CREATE POLICY "Users can view own notifications"
  ON user_notifications FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can update own notifications" ON user_notifications;
CREATE POLICY "Users can update own notifications"
  ON user_notifications FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

-- ============================================================
-- SECTION 7: Fix Function Search Paths
-- ============================================================

-- generate_wallet_address
CREATE OR REPLACE FUNCTION generate_wallet_address(user_uuid UUID)
RETURNS TEXT 
SET search_path = public, pg_temp
AS $$
DECLARE
  wallet_addr TEXT;
  addr_exists BOOLEAN;
BEGIN
  LOOP
    wallet_addr := '0x' || 
                   substring(replace(user_uuid::text, '-', '') from 1 for 8) || 
                   encode(gen_random_bytes(16), 'hex');
    
    SELECT EXISTS(SELECT 1 FROM wallets WHERE wallet_address = wallet_addr) INTO addr_exists;
    
    EXIT WHEN NOT addr_exists;
  END LOOP;
  
  RETURN wallet_addr;
END;
$$ LANGUAGE plpgsql;

-- create_notification
CREATE OR REPLACE FUNCTION create_notification(
  p_user_id UUID,
  p_title TEXT,
  p_message TEXT,
  p_type TEXT DEFAULT 'info',
  p_category TEXT DEFAULT 'system',
  p_transaction_id UUID DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'::jsonb
)
RETURNS UUID 
SET search_path = public, pg_temp
AS $$
DECLARE
  notification_id UUID;
BEGIN
  INSERT INTO user_notifications (
    user_id, 
    title, 
    message, 
    type, 
    category,
    related_transaction_id,
    metadata
  ) VALUES (
    p_user_id,
    p_title,
    p_message,
    p_type,
    p_category,
    p_transaction_id,
    p_metadata
  )
  RETURNING id INTO notification_id;
  
  RETURN notification_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- create_wallet_for_new_user
CREATE OR REPLACE FUNCTION create_wallet_for_new_user()
RETURNS TRIGGER 
SET search_path = public, pg_temp
AS $$
DECLARE
  new_wallet_address TEXT;
BEGIN
  new_wallet_address := generate_wallet_address(NEW.id);
  
  INSERT INTO wallets (
    user_id,
    wallet_type,
    wallet_address,
    balance_usd,
    balance_yab,
    balance_usdt,
    balance_usdc,
    balance_eth,
    balance_btc,
    balance_matic
  ) VALUES (
    NEW.id,
    'simulated',
    new_wallet_address,
    10000,
    0,
    1000,
    50,
    0.5,
    0,
    100
  );
  
  PERFORM create_notification(
    NEW.id,
    'Welcome to YAB!',
    'Your wallet has been created successfully. You have 10,000 USD demo funds to start trading.',
    'success',
    'wallet',
    NULL,
    jsonb_build_object('wallet_address', new_wallet_address)
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- notify_presale_purchase
CREATE OR REPLACE FUNCTION notify_presale_purchase()
RETURNS TRIGGER 
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.status = 'completed' AND (OLD.status IS NULL OR OLD.status != 'completed') THEN
    PERFORM create_notification(
      NEW.user_id,
      'Presale Purchase Completed',
      format('You successfully purchased %s YAB tokens for $%s', 
        NEW.total_tokens::numeric(10,2), 
        NEW.amount_usd::numeric(10,2)
      ),
      'success',
      'presale',
      NEW.id,
      jsonb_build_object(
        'amount_usd', NEW.amount_usd,
        'tokens', NEW.total_tokens,
        'payment_method', NEW.payment_method,
        'bonus_percent', NEW.bonus_percent
      )
    );
  ELSIF NEW.status = 'failed' AND (OLD.status IS NULL OR OLD.status != 'failed') THEN
    PERFORM create_notification(
      NEW.user_id,
      'Presale Purchase Failed',
      format('Your presale purchase of $%s has failed. Please try again.', 
        NEW.amount_usd::numeric(10,2)
      ),
      'error',
      'presale',
      NEW.id,
      jsonb_build_object('amount_usd', NEW.amount_usd)
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- notify_exchange_trade
CREATE OR REPLACE FUNCTION notify_exchange_trade()
RETURNS TRIGGER 
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.status = 'completed' THEN
    PERFORM create_notification(
      NEW.user_id,
      'Trade Executed',
      format('Swapped %s %s for %s %s',
        NEW.from_amount::numeric(10,4),
        NEW.from_token,
        NEW.to_amount::numeric(10,4),
        NEW.to_token
      ),
      'success',
      'trade',
      NEW.id,
      jsonb_build_object(
        'from_token', NEW.from_token,
        'to_token', NEW.to_token,
        'from_amount', NEW.from_amount,
        'to_amount', NEW.to_amount,
        'price', NEW.price
      )
    );
  ELSIF NEW.status = 'failed' THEN
    PERFORM create_notification(
      NEW.user_id,
      'Trade Failed',
      format('Your swap from %s to %s has failed.',
        NEW.from_token,
        NEW.to_token
      ),
      'error',
      'trade',
      NEW.id,
      jsonb_build_object(
        'from_token', NEW.from_token,
        'to_token', NEW.to_token
      )
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- notify_trading_order
CREATE OR REPLACE FUNCTION notify_trading_order()
RETURNS TRIGGER 
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.status = 'filled' AND (OLD.status IS NULL OR OLD.status != 'filled') THEN
    PERFORM create_notification(
      NEW.user_id,
      'Order Filled',
      format('%s order for %s %s at $%s has been filled',
        UPPER(NEW.side),
        NEW.amount::numeric(10,4),
        NEW.token_pair,
        NEW.price::numeric(10,4)
      ),
      'success',
      'trade',
      NEW.id,
      jsonb_build_object(
        'order_type', NEW.order_type,
        'side', NEW.side,
        'token_pair', NEW.token_pair,
        'amount', NEW.amount,
        'price', NEW.price
      )
    );
  ELSIF NEW.status = 'partially_filled' AND (OLD.status IS NULL OR OLD.status = 'open') THEN
    PERFORM create_notification(
      NEW.user_id,
      'Order Partially Filled',
      format('Your %s order for %s is partially filled (%s/%s)',
        NEW.token_pair,
        NEW.amount::numeric(10,4),
        NEW.filled_amount::numeric(10,4),
        NEW.amount::numeric(10,4)
      ),
      'info',
      'trade',
      NEW.id,
      jsonb_build_object(
        'filled_amount', NEW.filled_amount,
        'total_amount', NEW.amount
      )
    );
  ELSIF NEW.status = 'cancelled' AND (OLD.status IS NULL OR OLD.status != 'cancelled') THEN
    PERFORM create_notification(
      NEW.user_id,
      'Order Cancelled',
      format('Your %s order for %s has been cancelled',
        UPPER(NEW.side),
        NEW.token_pair
      ),
      'warning',
      'trade',
      NEW.id,
      jsonb_build_object(
        'order_type', NEW.order_type,
        'side', NEW.side,
        'token_pair', NEW.token_pair
      )
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- notify_user_transaction
CREATE OR REPLACE FUNCTION notify_user_transaction()
RETURNS TRIGGER 
SET search_path = public, pg_temp
AS $$
DECLARE
  notification_title TEXT;
  notification_message TEXT;
BEGIN
  IF NEW.status = 'completed' AND (OLD.status IS NULL OR OLD.status != 'completed') THEN
    CASE NEW.transaction_type
      WHEN 'stake' THEN
        notification_title := 'Staking Successful';
        notification_message := format('You have staked %s YAB tokens', 
          NEW.token_amount::numeric(10,2));
      WHEN 'unstake' THEN
        notification_title := 'Unstaking Successful';
        notification_message := format('You have unstaked %s YAB tokens', 
          NEW.token_amount::numeric(10,2));
      WHEN 'reward' THEN
        notification_title := 'Rewards Claimed';
        notification_message := format('You received %s YAB as staking rewards', 
          NEW.token_amount::numeric(10,2));
      WHEN 'transfer' THEN
        notification_title := 'Transfer Completed';
        notification_message := format('Successfully transferred %s YAB', 
          NEW.token_amount::numeric(10,2));
      ELSE
        notification_title := format('%s Transaction Completed', 
          UPPER(NEW.transaction_type));
        notification_message := format('Transaction of %s completed successfully', 
          NEW.token_amount::numeric(10,2));
    END CASE;
    
    PERFORM create_notification(
      NEW.user_id,
      notification_title,
      notification_message,
      'success',
      CASE 
        WHEN NEW.transaction_type IN ('stake', 'unstake', 'reward') THEN 'staking'
        ELSE 'wallet'
      END,
      NEW.id,
      jsonb_build_object(
        'transaction_type', NEW.transaction_type,
        'amount', NEW.amount,
        'token_amount', NEW.token_amount,
        'transaction_hash', NEW.transaction_hash
      )
    );
  ELSIF NEW.status = 'failed' AND (OLD.status IS NULL OR OLD.status != 'failed') THEN
    PERFORM create_notification(
      NEW.user_id,
      'Transaction Failed',
      format('Your %s transaction has failed', NEW.transaction_type),
      'error',
      'wallet',
      NEW.id,
      jsonb_build_object('transaction_type', NEW.transaction_type)
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- update_presale_config
CREATE OR REPLACE FUNCTION update_presale_config()
RETURNS TRIGGER 
SET search_path = public, pg_temp
AS $$
DECLARE
  total_raised_usd NUMERIC;
  total_tokens_sold_val NUMERIC;
BEGIN
  SELECT 
    COALESCE(SUM(amount_usd), 0),
    COALESCE(SUM(total_tokens), 0)
  INTO total_raised_usd, total_tokens_sold_val
  FROM presale_purchases
  WHERE status = 'completed';

  UPDATE presale_config
  SET 
    total_raised = total_raised_usd,
    total_tokens_sold = total_tokens_sold_val,
    updated_at = now()
  WHERE id = 1;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- update_user_tokens_on_purchase
CREATE OR REPLACE FUNCTION update_user_tokens_on_purchase()
RETURNS TRIGGER 
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.status = 'completed' THEN
    UPDATE user_profiles
    SET 
      yab_tokens = yab_tokens + NEW.total_tokens,
      updated_at = now()
    WHERE id = NEW.user_id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- update_wallet_on_purchase
CREATE OR REPLACE FUNCTION update_wallet_on_purchase()
RETURNS TRIGGER 
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.status = 'completed' THEN
    UPDATE wallets
    SET 
      balance_yab = balance_yab + NEW.total_tokens,
      balance_usd = balance_usd - NEW.amount_usd,
      updated_at = now()
    WHERE user_id = NEW.user_id AND wallet_type = 'simulated';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
/*
  # Add Presale Auto-Update Triggers
  
  This migration creates triggers to automatically update presale_config
  when new purchases are made:
  - Update raised amount
  - Update participants count
  - Update sold_tokens count
*/

-- Function to update presale config after purchase
CREATE OR REPLACE FUNCTION update_presale_config()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'completed' THEN
    -- Update the active presale config
    UPDATE presale_config
    SET 
      raised = raised + NEW.amount_usd,
      sold_tokens = sold_tokens + NEW.total_tokens,
      participants = (
        SELECT COUNT(DISTINCT user_id) 
        FROM presale_purchases 
        WHERE status = 'completed'
      ),
      updated_at = now()
    WHERE is_active = true;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for presale purchases
DROP TRIGGER IF EXISTS presale_purchase_trigger ON presale_purchases;
CREATE TRIGGER presale_purchase_trigger
  AFTER INSERT OR UPDATE ON presale_purchases
  FOR EACH ROW
  EXECUTE FUNCTION update_presale_config();

-- Function to update user profile tokens after purchase
CREATE OR REPLACE FUNCTION update_user_tokens_on_purchase()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'completed' THEN
    UPDATE user_profiles
    SET 
      total_tokens = COALESCE(total_tokens, 0) + NEW.total_tokens,
      updated_at = now()
    WHERE id = NEW.user_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for user tokens update
DROP TRIGGER IF EXISTS update_user_tokens_trigger ON presale_purchases;
CREATE TRIGGER update_user_tokens_trigger
  AFTER INSERT OR UPDATE ON presale_purchases
  FOR EACH ROW
  EXECUTE FUNCTION update_user_tokens_on_purchase();

-- Function to update wallet balance after purchase
CREATE OR REPLACE FUNCTION update_wallet_on_purchase()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'completed' THEN
    -- Update simulated wallet
    UPDATE wallets
    SET 
      balance_yab = COALESCE(balance_yab, 0) + NEW.total_tokens,
      balance_usd = COALESCE(balance_usd, 0) - NEW.amount_usd,
      updated_at = now()
    WHERE user_id = NEW.user_id AND wallet_type = 'simulated';
    
    -- If wallet doesn't exist, create one
    IF NOT FOUND THEN
      INSERT INTO wallets (user_id, wallet_type, balance_yab, balance_usd)
      VALUES (NEW.user_id, 'simulated', NEW.total_tokens, 10000 - NEW.amount_usd);
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for wallet update
DROP TRIGGER IF EXISTS update_wallet_trigger ON presale_purchases;
CREATE TRIGGER update_wallet_trigger
  AFTER INSERT OR UPDATE ON presale_purchases
  FOR EACH ROW
  EXECUTE FUNCTION update_wallet_on_purchase();
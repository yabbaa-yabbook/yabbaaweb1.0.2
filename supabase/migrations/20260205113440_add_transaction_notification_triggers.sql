/*
  # İşlem Bildirimleri Trigger'ları

  Bu migration aşağıdaki işlemler için otomatik bildirim oluşturur:
  1. Presale satın alımları
  2. Exchange swap işlemleri
  3. Limit/Market order işlemleri
  4. Cüzdan transferleri

  Her işlem tamamlandığında kullanıcıya bildirim gönderilir.
*/

-- Presale satın alım bildirimi
CREATE OR REPLACE FUNCTION notify_presale_purchase()
RETURNS TRIGGER AS $$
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

-- Exchange trade bildirimi
CREATE OR REPLACE FUNCTION notify_exchange_trade()
RETURNS TRIGGER AS $$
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

-- Limit order bildirimi
CREATE OR REPLACE FUNCTION notify_trading_order()
RETURNS TRIGGER AS $$
BEGIN
  -- Order filled notification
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
  -- Partially filled notification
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
  -- Cancelled notification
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

-- User transaction bildirimi
CREATE OR REPLACE FUNCTION notify_user_transaction()
RETURNS TRIGGER AS $$
DECLARE
  notification_title TEXT;
  notification_message TEXT;
BEGIN
  IF NEW.status = 'completed' AND (OLD.status IS NULL OR OLD.status != 'completed') THEN
    -- Set title and message based on transaction type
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

-- Create triggers
DROP TRIGGER IF EXISTS presale_purchase_notification ON presale_purchases;
CREATE TRIGGER presale_purchase_notification
  AFTER INSERT OR UPDATE ON presale_purchases
  FOR EACH ROW
  EXECUTE FUNCTION notify_presale_purchase();

DROP TRIGGER IF EXISTS exchange_trade_notification ON exchange_trades;
CREATE TRIGGER exchange_trade_notification
  AFTER INSERT OR UPDATE ON exchange_trades
  FOR EACH ROW
  EXECUTE FUNCTION notify_exchange_trade();

DROP TRIGGER IF EXISTS trading_order_notification ON trading_orders;
CREATE TRIGGER trading_order_notification
  AFTER INSERT OR UPDATE ON trading_orders
  FOR EACH ROW
  EXECUTE FUNCTION notify_trading_order();

DROP TRIGGER IF EXISTS user_transaction_notification ON user_transactions;
CREATE TRIGGER user_transaction_notification
  AFTER INSERT OR UPDATE ON user_transactions
  FOR EACH ROW
  EXECUTE FUNCTION notify_user_transaction();
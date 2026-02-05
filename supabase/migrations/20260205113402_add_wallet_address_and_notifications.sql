/*
  # Cüzdan Adresi ve Bildirim Sistemi

  1. Wallet Güncellemeleri
    - `wallet_address` - Benzersiz cüzdan adresi (0x... formatında)
    - Mevcut cüzdanlar için otomatik adres oluşturma

  2. Yeni User Notifications Tablosu
    - `id` - UUID primary key
    - `user_id` - Auth.users foreign key
    - `title` - Bildirim başlığı
    - `message` - Bildirim içeriği
    - `type` - Bildirim tipi (info, success, warning, error, transaction)
    - `category` - Kategori (trade, presale, staking, wallet, system)
    - `is_read` - Okunma durumu
    - `related_transaction_id` - İlişkili işlem ID
    - `metadata` - Ek bilgiler (JSON)
    - `created_at` - Oluşturma zamanı

  3. RLS Politikaları
    - Kullanıcılar sadece kendi bildirimlerini görebilir
    - Kullanıcılar kendi bildirimlerini okundu işaretleyebilir

  4. Helper Fonksiyonlar
    - Benzersiz wallet adresi oluşturma
    - Bildirim oluşturma
*/

-- Wallets tablosuna wallet_address ekle
ALTER TABLE wallets 
ADD COLUMN IF NOT EXISTS wallet_address TEXT UNIQUE;

-- Create index for wallet address lookups
CREATE INDEX IF NOT EXISTS idx_wallets_address ON wallets(wallet_address);

-- User notifications tablosu oluştur
CREATE TABLE IF NOT EXISTS user_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info' CHECK (type IN ('info', 'success', 'warning', 'error', 'transaction')),
  category TEXT NOT NULL DEFAULT 'system' CHECK (category IN ('trade', 'presale', 'staking', 'wallet', 'system')),
  is_read BOOLEAN DEFAULT false,
  related_transaction_id UUID,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_user_notifications_user ON user_notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_user_notifications_unread ON user_notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_user_notifications_created ON user_notifications(created_at DESC);

-- Enable RLS
ALTER TABLE user_notifications ENABLE ROW LEVEL SECURITY;

-- RLS policies for user_notifications
CREATE POLICY "Users can view own notifications"
  ON user_notifications FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications"
  ON user_notifications FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Function to generate unique wallet address
CREATE OR REPLACE FUNCTION generate_wallet_address(user_uuid UUID)
RETURNS TEXT AS $$
DECLARE
  wallet_addr TEXT;
  addr_exists BOOLEAN;
BEGIN
  LOOP
    -- Generate address: 0x + first 8 chars of user UUID + 32 random hex chars
    wallet_addr := '0x' || 
                   substring(replace(user_uuid::text, '-', '') from 1 for 8) || 
                   encode(gen_random_bytes(16), 'hex');
    
    -- Check if address already exists
    SELECT EXISTS(SELECT 1 FROM wallets WHERE wallet_address = wallet_addr) INTO addr_exists;
    
    -- Exit loop if unique address found
    EXIT WHEN NOT addr_exists;
  END LOOP;
  
  RETURN wallet_addr;
END;
$$ LANGUAGE plpgsql;

-- Function to create notification
CREATE OR REPLACE FUNCTION create_notification(
  p_user_id UUID,
  p_title TEXT,
  p_message TEXT,
  p_type TEXT DEFAULT 'info',
  p_category TEXT DEFAULT 'system',
  p_transaction_id UUID DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'::jsonb
)
RETURNS UUID AS $$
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

-- Update existing wallets with addresses
DO $$
DECLARE
  wallet_record RECORD;
BEGIN
  FOR wallet_record IN 
    SELECT id, user_id 
    FROM wallets 
    WHERE wallet_address IS NULL
  LOOP
    UPDATE wallets 
    SET wallet_address = generate_wallet_address(wallet_record.user_id)
    WHERE id = wallet_record.id;
  END LOOP;
END $$;

-- Update create_wallet_for_new_user function to include address
CREATE OR REPLACE FUNCTION create_wallet_for_new_user()
RETURNS TRIGGER AS $$
DECLARE
  new_wallet_address TEXT;
BEGIN
  -- Generate unique wallet address
  new_wallet_address := generate_wallet_address(NEW.id);
  
  -- Create simulated wallet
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
  
  -- Create welcome notification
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
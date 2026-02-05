/*
  # Otomatik Cüzdan Oluşturma Sistemi

  1. Yeni Fonksiyon
    - `create_wallet_for_new_user()` - Yeni kullanıcı için otomatik cüzdan oluşturur
    
  2. Trigger
    - auth.users tablosuna INSERT olduğunda otomatik cüzdan oluşturur
    
  3. Başlangıç Bakiyeleri
    - 10,000 USD (simulated)
    - 1,000 USDT
    - 0.5 ETH
    - 100 MATIC
    - 50 USDC
    - 0 YAB (presale veya swap ile eklenecek)
    - 0 BTC

  4. Güvenlik
    - Otomatik oluşturulan cüzdan için RLS politikaları mevcut
    - Her kullanıcı sadece kendi cüzdanını görebilir
*/

-- Otomatik cüzdan oluşturma fonksiyonu
CREATE OR REPLACE FUNCTION create_wallet_for_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Simulated wallet oluştur (demo/test amaçlı)
  INSERT INTO wallets (
    user_id,
    wallet_type,
    balance_usd,
    balance_yab,
    balance_usdt,
    balance_usdc,
    balance_eth,
    balance_btc,
    balance_matic,
    total_deposits,
    total_withdrawals,
    last_transaction_at
  ) VALUES (
    NEW.id,
    'simulated',
    10000,    -- 10,000 USD başlangıç
    0,        -- YAB presale veya swap ile eklenecek
    1000,     -- 1,000 USDT
    50,       -- 50 USDC
    0.5,      -- 0.5 ETH
    0,        -- 0 BTC
    100,      -- 100 MATIC
    0,
    0,
    NOW()
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger oluştur
DROP TRIGGER IF EXISTS create_wallet_on_signup ON auth.users;
CREATE TRIGGER create_wallet_on_signup
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION create_wallet_for_new_user();

-- Mevcut kullanıcılar için cüzdan kontrolü ve oluşturma
DO $$
DECLARE
  user_record RECORD;
BEGIN
  FOR user_record IN 
    SELECT u.id 
    FROM auth.users u
    WHERE NOT EXISTS (
      SELECT 1 FROM wallets w 
      WHERE w.user_id = u.id AND w.wallet_type = 'simulated'
    )
  LOOP
    INSERT INTO wallets (
      user_id,
      wallet_type,
      balance_usd,
      balance_yab,
      balance_usdt,
      balance_usdc,
      balance_eth,
      balance_btc,
      balance_matic,
      total_deposits,
      total_withdrawals,
      last_transaction_at
    ) VALUES (
      user_record.id,
      'simulated',
      10000,
      0,
      1000,
      50,
      0.5,
      0,
      100,
      0,
      0,
      NOW()
    );
  END LOOP;
END $$;
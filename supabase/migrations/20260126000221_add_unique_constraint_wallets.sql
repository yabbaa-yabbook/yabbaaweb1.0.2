/*
  # Add unique constraint to wallets table

  1. Changes
    - Add unique constraint on (user_id, wallet_type) to prevent duplicate wallets

  2. Security
    - Prevents race conditions creating multiple wallets for same user
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'wallets_user_id_wallet_type_unique'
  ) THEN
    ALTER TABLE wallets ADD CONSTRAINT wallets_user_id_wallet_type_unique UNIQUE (user_id, wallet_type);
  END IF;
END $$;
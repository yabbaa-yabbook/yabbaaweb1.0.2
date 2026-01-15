/*
  # Add Admin Role to User Profiles

  1. Changes
    - Add `is_admin` column to `user_profiles` table
    - Default value is false for security
    
  2. Security
    - Only admins can update admin status (handled in application layer)
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'is_admin'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN is_admin boolean DEFAULT false;
  END IF;
END $$;
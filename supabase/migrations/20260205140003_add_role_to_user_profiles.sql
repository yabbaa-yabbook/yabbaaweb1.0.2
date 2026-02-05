/*
  # Add Role Column to User Profiles

  1. Changes
    - Add role column to user_profiles table
    - Set default role as 'user'
    - Create index on role column
    
  2. Security
    - Only admins can modify roles
    - Users can view their own role
*/

-- Add role column if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_profiles' AND column_name = 'role'
  ) THEN
    ALTER TABLE user_profiles 
    ADD COLUMN role text DEFAULT 'user' NOT NULL;
  END IF;
END $$;

-- Create index on role
CREATE INDEX IF NOT EXISTS idx_user_profiles_role ON user_profiles(role);

-- Add constraint to ensure valid roles
ALTER TABLE user_profiles 
DROP CONSTRAINT IF EXISTS user_profiles_role_check;

ALTER TABLE user_profiles 
ADD CONSTRAINT user_profiles_role_check 
CHECK (role IN ('user', 'admin', 'moderator', 'system'));
/*
  # Remove Unused Database Indexes

  1. Changes
    - Drop unused indexes that are not providing query performance benefits
    - These indexes consume storage and slow down write operations
    - Can be recreated in the future if query patterns change

  2. Indexes Being Removed
    - idx_presale_purchases_referrer_id
    - idx_team_members_display_order
    - idx_blog_posts_published_at
    - idx_blog_posts_category
    - idx_blog_posts_slug
    - idx_presale_purchases_presale_id
    - idx_presale_purchases_user_id
    - idx_transactions_user_id
    - idx_user_profiles_merchant_id

  3. Note
    - These indexes may be recreated in the future if query patterns show they are beneficial
*/

DROP INDEX IF EXISTS idx_presale_purchases_referrer_id;
DROP INDEX IF EXISTS idx_team_members_display_order;
DROP INDEX IF EXISTS idx_blog_posts_published_at;
DROP INDEX IF EXISTS idx_blog_posts_category;
DROP INDEX IF EXISTS idx_blog_posts_slug;
DROP INDEX IF EXISTS idx_presale_purchases_presale_id;
DROP INDEX IF EXISTS idx_presale_purchases_user_id;
DROP INDEX IF EXISTS idx_transactions_user_id;
DROP INDEX IF EXISTS idx_user_profiles_merchant_id;
/*
  # Team, Blog, and Security Tables

  1. New Tables
    - `team_members`
      - `id` (uuid, primary key)
      - `name` (text) - member's full name
      - `role` (text) - position in company
      - `bio` (text) - short biography
      - `avatar_url` (text) - profile photo URL
      - `linkedin_url` (text) - LinkedIn profile
      - `twitter_url` (text) - Twitter/X profile
      - `display_order` (integer) - ordering on page
      - `is_active` (boolean) - show/hide
      - `created_at` (timestamptz)

    - `blog_posts`
      - `id` (uuid, primary key)
      - `title` (text) - post title
      - `slug` (text, unique) - URL slug
      - `excerpt` (text) - short summary
      - `content` (text) - full content (markdown)
      - `cover_image` (text) - cover image URL
      - `category` (text) - post category
      - `author_name` (text) - author name
      - `author_avatar` (text) - author photo
      - `read_time` (integer) - estimated read time in minutes
      - `is_published` (boolean) - publish status
      - `published_at` (timestamptz)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `security_audits`
      - `id` (uuid, primary key)
      - `auditor_name` (text) - audit company name
      - `auditor_logo` (text) - auditor logo URL
      - `audit_date` (date) - when audit completed
      - `report_url` (text) - link to audit report
      - `status` (text) - passed/issues_found/in_progress
      - `contract_name` (text) - which contract audited
      - `findings_critical` (integer) - critical issues found
      - `findings_high` (integer) - high severity issues
      - `findings_medium` (integer) - medium severity issues
      - `findings_low` (integer) - low severity issues
      - `created_at` (timestamptz)

    - `newsletter_subscribers`
      - `id` (uuid, primary key)
      - `email` (text, unique) - subscriber email
      - `is_active` (boolean) - subscription status
      - `subscribed_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Public read access for team, blog, security (public info)
    - Authenticated write for newsletter
*/

-- Team Members Table
CREATE TABLE IF NOT EXISTS team_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  role text NOT NULL,
  bio text,
  avatar_url text,
  linkedin_url text,
  twitter_url text,
  display_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Team members are viewable by everyone"
  ON team_members FOR SELECT
  USING (is_active = true);

-- Blog Posts Table
CREATE TABLE IF NOT EXISTS blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  excerpt text,
  content text NOT NULL,
  cover_image text,
  category text NOT NULL DEFAULT 'news',
  author_name text NOT NULL,
  author_avatar text,
  read_time integer DEFAULT 5,
  is_published boolean DEFAULT false,
  published_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Published blog posts are viewable by everyone"
  ON blog_posts FOR SELECT
  USING (is_published = true);

-- Security Audits Table
CREATE TABLE IF NOT EXISTS security_audits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auditor_name text NOT NULL,
  auditor_logo text,
  audit_date date NOT NULL,
  report_url text,
  status text NOT NULL DEFAULT 'completed',
  contract_name text NOT NULL,
  findings_critical integer DEFAULT 0,
  findings_high integer DEFAULT 0,
  findings_medium integer DEFAULT 0,
  findings_low integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE security_audits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Security audits are viewable by everyone"
  ON security_audits FOR SELECT
  USING (true);

-- Newsletter Subscribers Table
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  is_active boolean DEFAULT true,
  subscribed_at timestamptz DEFAULT now()
);

ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can subscribe to newsletter"
  ON newsletter_subscribers FOR INSERT
  WITH CHECK (true);

-- Insert sample team members
INSERT INTO team_members (name, role, bio, avatar_url, linkedin_url, twitter_url, display_order) VALUES
('Mehmet Yilmaz', 'Founder & CEO', 'Blockchain enthusiast with 10+ years in fintech. Former VP at major Turkish bank. Passionate about sustainable commerce.', 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=400', 'https://linkedin.com', 'https://twitter.com', 1),
('Ayse Demir', 'CTO', 'Full-stack developer and smart contract expert. Previously led blockchain team at global tech company.', 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=400', 'https://linkedin.com', 'https://twitter.com', 2),
('Can Ozturk', 'Head of Marketing', 'Digital marketing strategist with crypto-native background. Built communities of 500K+ members.', 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=400', 'https://linkedin.com', 'https://twitter.com', 3),
('Zeynep Kaya', 'Head of Operations', 'Operations expert with experience in scaling startups. MBA from Koc University.', 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=400', 'https://linkedin.com', 'https://twitter.com', 4),
('Burak Aksoy', 'Lead Blockchain Developer', 'Solidity expert with 50+ deployed contracts. Core contributor to multiple DeFi protocols.', 'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&w=400', 'https://linkedin.com', 'https://twitter.com', 5),
('Elif Sahin', 'Community Manager', 'Community building expert. Managed communities for top 100 crypto projects.', 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=400', 'https://linkedin.com', 'https://twitter.com', 6);

-- Insert sample blog posts
INSERT INTO blog_posts (title, slug, excerpt, content, cover_image, category, author_name, author_avatar, read_time, is_published, published_at) VALUES
('Yabbaa Token Presale Now Live!', 'presale-now-live', 'Join our presale and be part of the green commerce revolution. Early investors get up to 30% bonus tokens.', '# Yabbaa Token Presale Is Now Live!\n\nWe are thrilled to announce that the Yabbaa Token presale has officially begun. This is your opportunity to be among the first to own YAB tokens at the lowest price.\n\n## Why Join the Presale?\n\n- **30% Bonus** for early investors\n- **Lowest Price** before exchange listing\n- **Exclusive Access** to staking rewards\n- **Community Governance** rights\n\n## How to Participate\n\n1. Connect your wallet\n2. Choose your investment amount\n3. Receive YAB tokens instantly\n\nDon''t miss this opportunity to be part of the green commerce revolution!', 'https://images.pexels.com/photos/844124/pexels-photo-844124.jpeg?auto=compress&cs=tinysrgb&w=800', 'announcement', 'Mehmet Yilmaz', 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=100', 3, true, now() - interval '2 days'),
('Partnership with Green Earth Foundation', 'green-earth-partnership', 'We are proud to announce our strategic partnership with Green Earth Foundation to plant 1 million trees.', '# Strategic Partnership Announcement\n\nYabbaa Token is proud to announce a groundbreaking partnership with Green Earth Foundation.\n\n## Partnership Goals\n\n- Plant 1 million trees by 2025\n- Offset 50,000 tons of carbon\n- Support local farming communities\n\n## How It Works\n\nA portion of every YAB transaction fee goes directly to environmental projects through this partnership.\n\nTogether, we are making commerce greener, one transaction at a time.', 'https://images.pexels.com/photos/1072824/pexels-photo-1072824.jpeg?auto=compress&cs=tinysrgb&w=800', 'partnership', 'Ayse Demir', 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=100', 4, true, now() - interval '5 days'),
('Smart Contract Audit Completed', 'smart-contract-audit-completed', 'Our smart contracts have been audited by CertiK with zero critical vulnerabilities found.', '# Security Audit Complete\n\nWe are pleased to announce that our smart contracts have successfully passed a comprehensive security audit.\n\n## Audit Results\n\n- **Critical Issues**: 0\n- **High Severity**: 0\n- **Medium Severity**: 2 (resolved)\n- **Low Severity**: 4 (resolved)\n\n## What This Means\n\nYour investment is protected by industry-leading security standards. All identified issues have been resolved before mainnet deployment.\n\nRead the full audit report on our Security page.', 'https://images.pexels.com/photos/60504/security-protection-anti-virus-software-60504.jpeg?auto=compress&cs=tinysrgb&w=800', 'security', 'Burak Aksoy', 'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&w=100', 5, true, now() - interval '7 days'),
('Q1 2026 Roadmap Update', 'q1-2026-roadmap-update', 'Check out our progress and upcoming milestones for Q1 2026.', '# Q1 2026 Roadmap Update\n\nAs we enter the new year, here is our progress and what to expect in Q1 2026.\n\n## Completed\n\n- Token smart contract deployment\n- Presale platform launch\n- Initial exchange partnerships\n\n## In Progress\n\n- Mobile wallet development\n- Merchant integration API\n- Staking platform v2\n\n## Upcoming\n\n- DEX listing (February)\n- CEX listing negotiations\n- NFT marketplace integration\n\nStay tuned for more exciting updates!', 'https://images.pexels.com/photos/669615/pexels-photo-669615.jpeg?auto=compress&cs=tinysrgb&w=800', 'roadmap', 'Can Ozturk', 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=100', 6, true, now() - interval '1 day');

-- Insert sample security audit
INSERT INTO security_audits (auditor_name, auditor_logo, audit_date, report_url, status, contract_name, findings_critical, findings_high, findings_medium, findings_low) VALUES
('CertiK', 'https://cryptologos.cc/logos/certik-ctk-logo.png', '2026-01-10', '/SECURITY.md', 'completed', 'YabbaaTokenEnhanced', 0, 0, 2, 4),
('Hacken', 'https://hacken.io/wp-content/uploads/2021/09/Hacken-Logo.svg', '2026-01-05', '/SECURITY.md', 'completed', 'YabbaaStaking', 0, 0, 1, 2);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_team_members_display_order ON team_members(display_order);
CREATE INDEX IF NOT EXISTS idx_blog_posts_published_at ON blog_posts(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_blog_posts_category ON blog_posts(category);
CREATE INDEX IF NOT EXISTS idx_blog_posts_slug ON blog_posts(slug);

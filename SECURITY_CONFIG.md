# Security Configuration Requirements

This document outlines the security configurations that need to be applied to the Supabase project through the Supabase Dashboard.

## ⚠️ Critical Security Issues

### 1. Auth DB Connection Strategy

**Issue:** Auth server is using fixed connection count instead of percentage-based allocation.

**Current State:** Auth server configured to use maximum 10 connections.

**Required Action:**
1. Go to Supabase Dashboard → Project Settings → Database
2. Locate "Connection Pooling" settings
3. Switch Auth server connection strategy from "Fixed" to "Percentage"
4. This allows the Auth server to scale connections based on available database resources
5. Recommended: Set to 10-15% of total connections

**Why This Matters:** When you increase instance size, the Auth server won't automatically benefit from additional connections unless using percentage-based allocation.

---

### 2. Leaked Password Protection

**Issue:** Password breach detection is currently disabled.

**Current State:** Supabase Auth is not checking passwords against HaveIBeenPwned.org database.

**Required Action:**
1. Go to Supabase Dashboard → Authentication → Policies
2. Find "Password Protection" or "Leaked Password Protection" setting
3. Enable the "Check passwords against HaveIBeenPwned" option
4. This will prevent users from using compromised passwords

**Why This Matters:** This feature protects users from using passwords that have been exposed in data breaches, significantly improving account security.

---

## Additional Security Recommendations

### 3. Row Level Security (RLS)

✅ **Status:** All tables have RLS enabled with appropriate policies.

### 4. Database Indexes

✅ **Status:** Unused indexes have been removed to improve write performance and reduce storage overhead.

### 5. Admin Access

✅ **Status:** Admin role system implemented with proper authentication checks.

---

## How to Apply These Changes

### Via Supabase Dashboard

1. Log in to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project: **yabbaa-token-ecosystem**
3. Navigate to the appropriate sections as described above
4. Apply the configuration changes
5. No database migration or application restart required

### Verification

After applying the changes:

1. **Connection Strategy:**
   - Go to Database Settings
   - Verify "Auth" shows percentage-based connection allocation

2. **Password Protection:**
   - Try to create a test account with a known compromised password (e.g., "password123")
   - The system should reject it with a security warning

---

## Security Checklist

- [ ] Auth DB Connection Strategy changed to percentage-based
- [ ] Leaked Password Protection enabled
- [x] RLS enabled on all tables
- [x] Unused indexes removed
- [x] Admin authentication implemented
- [x] Secure password requirements in place

---

## Notes

- These settings cannot be modified through SQL migrations
- Changes take effect immediately after saving in the dashboard
- No downtime required for these configuration changes
- Settings persist across database restarts and updates

---

## Support

If you need help applying these changes, refer to:
- [Supabase Auth Documentation](https://supabase.com/docs/guides/auth)
- [Supabase Database Configuration](https://supabase.com/docs/guides/database/configuration)
- [Security Best Practices](https://supabase.com/docs/guides/auth/security)

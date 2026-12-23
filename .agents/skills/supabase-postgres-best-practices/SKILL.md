---
name: supabase-postgres-best-practices
description: Apply Supabase and PostgreSQL best practices for RLS policies, indexes, schema design, and auth patterns in production applications.
metadata:
  author: Supabase / PostgreSQL Community
  version: "1.0.0"
---

# Supabase + PostgreSQL Best Practices

## When to Use
Activate this skill when:
- Designing a Supabase database schema for a production application
- Writing Row Level Security (RLS) policies for Supabase tables
- Creating PostgreSQL indexes to optimize Supabase queries
- Setting up authentication and authorization patterns in Supabase
- Reviewing Supabase schema migrations or SQL for correctness and security

---

## Row Level Security (RLS)

### Always Enable RLS on User-Facing Tables
```sql
-- Enable RLS on every table that holds user data
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
```

> **Critical:** A table with RLS disabled is accessible to any authenticated user via the client SDK or REST API. Enable RLS first, then add permissive policies.

### Common RLS Policy Patterns

**1. User owns their own rows**
```sql
-- Allow users to SELECT their own data
CREATE POLICY "Users can view own posts"
  ON posts FOR SELECT
  USING (auth.uid() = user_id);

-- Allow users to INSERT their own rows
CREATE POLICY "Users can insert own posts"
  ON posts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Allow users to UPDATE their own rows
CREATE POLICY "Users can update own posts"
  ON posts FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Allow users to DELETE their own rows
CREATE POLICY "Users can delete own posts"
  ON posts FOR DELETE
  USING (auth.uid() = user_id);
```

**2. Public read, authenticated write**
```sql
CREATE POLICY "Anyone can read published posts"
  ON posts FOR SELECT
  USING (published = true);

CREATE POLICY "Authors can manage own posts"
  ON posts FOR ALL
  USING (auth.uid() = user_id);
```

**3. Role-based access (using user metadata)**
```sql
-- Using JWT claim from user metadata
CREATE POLICY "Admins can do anything"
  ON posts FOR ALL
  USING (auth.jwt() ->> 'role' = 'admin');
```

**4. Organization / team access**
```sql
-- Users can access rows belonging to their organization
CREATE POLICY "Org members can view org data"
  ON documents FOR SELECT
  USING (
    org_id IN (
      SELECT org_id FROM org_members WHERE user_id = auth.uid()
    )
  );
```

**5. Service role bypass**
```sql
-- Functions called with service_role key bypass RLS automatically
-- For server-side functions that need full access, use the service role client
-- Never expose the service role key on the client side
```

### RLS Performance Tips
- Index all columns used in `USING` and `WITH CHECK` clauses
- Keep policy expressions simple — complex subqueries in every row check are expensive
- Use `security definer` functions to encapsulate complex permission logic
- Use `auth.uid()` (not `auth.email()`) — UIDs are indexed, emails are not

---

## Schema Design for Supabase

### Profiles Table Pattern
```sql
-- Always create a profiles table linked to auth.users
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, full_name)
  VALUES (NEW.id, NEW.raw_user_meta_data ->> 'full_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
```

### Timestamps
```sql
-- Always add created_at and updated_at
ALTER TABLE posts ADD COLUMN created_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE posts ADD COLUMN updated_at TIMESTAMPTZ DEFAULT NOW();

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_posts_updated_at
  BEFORE UPDATE ON posts
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
```

### Soft Deletes
```sql
ALTER TABLE posts ADD COLUMN deleted_at TIMESTAMPTZ;

-- RLS filter for soft deletes
CREATE POLICY "Exclude deleted posts"
  ON posts FOR SELECT
  USING (deleted_at IS NULL);
```

### Enums for Finite States
```sql
CREATE TYPE post_status AS ENUM ('draft', 'published', 'archived');
ALTER TABLE posts ADD COLUMN status post_status DEFAULT 'draft';
```

---

## Indexes for Supabase/PostgreSQL

### Essential Index Patterns
```sql
-- Foreign key columns (Supabase does NOT auto-index FKs)
CREATE INDEX idx_posts_user_id ON posts(user_id);
CREATE INDEX idx_comments_post_id ON comments(post_id);

-- Frequently filtered columns
CREATE INDEX idx_posts_status ON posts(status);
CREATE INDEX idx_posts_published_at ON posts(published_at DESC)
  WHERE deleted_at IS NULL;  -- partial index for active posts

-- Full-text search
CREATE INDEX idx_posts_fts ON posts
  USING GIN(to_tsvector('english', title || ' ' || coalesce(body, '')));

-- JSONB fields
CREATE INDEX idx_profiles_metadata ON profiles USING GIN(metadata);

-- Composite index for common filters
CREATE INDEX idx_posts_user_status ON posts(user_id, status, created_at DESC);
```

### Analyze Index Usage
```sql
-- Find unused indexes
SELECT schemaname, tablename, indexname, idx_scan
FROM pg_stat_user_indexes
WHERE idx_scan = 0
ORDER BY schemaname, tablename;

-- Find sequential scans (missing indexes)
SELECT schemaname, tablename, seq_scan, idx_scan
FROM pg_stat_user_tables
WHERE seq_scan > idx_scan
ORDER BY seq_scan DESC;
```

---

## Auth Patterns

### Magic Link (Passwordless)
```ts
const { error } = await supabase.auth.signInWithOtp({ email })
```

### OAuth (Social Login)
```ts
const { error } = await supabase.auth.signInWithOAuth({
  provider: 'google',
  options: { redirectTo: `${window.location.origin}/auth/callback` }
})
```

### Session Handling in Next.js (App Router)
```ts
// middleware.ts — refresh session on every request
import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'

export async function middleware(request) {
  const response = NextResponse.next()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { cookies: { /* get/set/remove cookie helpers */ } }
  )
  await supabase.auth.getUser()  // refreshes session
  return response
}
```

### Protected API Routes / Server Actions
```ts
// Always verify server-side — never trust client-sent user IDs
const { data: { user }, error } = await supabase.auth.getUser()
if (!user) return new Response("Unauthorized", { status: 401 })
```

---

## Security Checklist
- [ ] RLS enabled on every user-facing table
- [ ] All policy `USING` clause columns are indexed
- [ ] `auth.uid()` used in policies (not `auth.email()`)
- [ ] Service role key is NEVER exposed to the client
- [ ] Foreign key columns are indexed
- [ ] `updated_at` trigger in place for mutable tables
- [ ] Soft-delete pattern includes RLS filter for `deleted_at IS NULL`
- [ ] User sessions verified server-side before any privileged operation
- [ ] Enums used for status/type columns (not bare strings)
- [ ] Migrations are version-controlled and reviewed before applying to production
- [ ] No raw SQL interpolation with user input (use parameterized queries)

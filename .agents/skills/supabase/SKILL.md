---
name: supabase
description: Build full-stack applications with Supabase — auth, storage, realtime subscriptions, edge functions, and the client SDK.
metadata:
  author: Supabase
  version: "1.0.0"
---

# Supabase Full-Stack Usage Guide

## When to Use
Activate this skill when:
- Setting up Supabase in a new project
- Implementing authentication flows with Supabase Auth
- Querying or mutating data via the Supabase client SDK
- Setting up Supabase Storage for file uploads
- Building real-time features with Supabase Realtime
- Writing Supabase Edge Functions (Deno)
- Reviewing Supabase integration code for correctness or best practices

---

## Setup

### Installation
```bash
npm install @supabase/supabase-js
# For Next.js with SSR:
npm install @supabase/ssr
```

### Environment Variables
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
# Never expose this client-side:
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### Client Initialization

**Browser / React (singleton pattern)**
```ts
// lib/supabase/client.ts
import { createBrowserClient } from '@supabase/ssr'
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

**Server (Next.js App Router)**
```ts
// lib/supabase/server.ts
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
export async function createClient() {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        }
      }
    }
  )
}
```

---

## Authentication

### Sign Up
```ts
const { data, error } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'secure-password',
  options: {
    data: { full_name: 'Jane Smith' }  // stored in raw_user_meta_data
  }
})
```

### Sign In
```ts
// Email + password
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'secure-password'
})

// Magic link
const { error } = await supabase.auth.signInWithOtp({ email })

// OAuth
const { error } = await supabase.auth.signInWithOAuth({
  provider: 'github',
  options: { redirectTo: `${origin}/auth/callback` }
})
```

### Sign Out
```ts
await supabase.auth.signOut()
```

### Get Current User (Server-side — always verify this way)
```ts
const { data: { user }, error } = await supabase.auth.getUser()
if (!user) throw new Error("Not authenticated")
```

### Auth State Listener (Client-side)
```ts
const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
  if (event === 'SIGNED_IN') router.push('/dashboard')
  if (event === 'SIGNED_OUT') router.push('/login')
})
// Clean up:
return () => subscription.unsubscribe()
```

---

## Database Queries

### Select
```ts
// Select all
const { data, error } = await supabase.from('posts').select('*')

// Select specific columns with relations
const { data, error } = await supabase
  .from('posts')
  .select('id, title, author:profiles(username, avatar_url)')

// Filter, sort, paginate
const { data, error } = await supabase
  .from('posts')
  .select('*')
  .eq('status', 'published')
  .order('created_at', { ascending: false })
  .range(0, 9)  // pagination: first 10

// Single row
const { data, error } = await supabase
  .from('posts')
  .select('*')
  .eq('id', postId)
  .single()
```

### Insert
```ts
const { data, error } = await supabase
  .from('posts')
  .insert({ title: 'Hello', body: '...', user_id: user.id })
  .select()  // return the inserted row
  .single()
```

### Update
```ts
const { data, error } = await supabase
  .from('posts')
  .update({ title: 'Updated Title' })
  .eq('id', postId)
  .select()
  .single()
```

### Upsert
```ts
const { data, error } = await supabase
  .from('profiles')
  .upsert({ id: user.id, username: 'newname' })
  .select()
```

### Delete
```ts
const { error } = await supabase
  .from('posts')
  .delete()
  .eq('id', postId)
```

### Error Handling Pattern
```ts
const { data, error } = await supabase.from('posts').select('*')
if (error) {
  console.error('Supabase error:', error.message, error.code)
  throw error
}
// data is now typed
```

### RPC (Stored Functions)
```ts
const { data, error } = await supabase.rpc('get_post_stats', { post_id: id })
```

---

## Realtime Subscriptions

### Subscribe to Table Changes
```ts
const channel = supabase
  .channel('room:1')
  .on(
    'postgres_changes',
    { event: '*', schema: 'public', table: 'messages', filter: `room_id=eq.1` },
    (payload) => {
      if (payload.eventType === 'INSERT') setMessages(prev => [...prev, payload.new])
      if (payload.eventType === 'DELETE') setMessages(prev => prev.filter(m => m.id !== payload.old.id))
    }
  )
  .subscribe()

// Cleanup
return () => supabase.removeChannel(channel)
```

### Broadcast (Presence + Custom Events)
```ts
const channel = supabase.channel('collab-room')

// Send a custom event
channel.send({ type: 'broadcast', event: 'cursor-move', payload: { x, y } })

// Receive custom events
channel.on('broadcast', { event: 'cursor-move' }, ({ payload }) => {
  updateCursor(payload)
})

channel.subscribe()
```

---

## Storage

### Upload a File
```ts
const { data, error } = await supabase.storage
  .from('avatars')
  .upload(`${user.id}/avatar.jpg`, file, {
    cacheControl: '3600',
    upsert: true,
    contentType: 'image/jpeg'
  })
```

### Get Public URL
```ts
const { data } = supabase.storage
  .from('avatars')
  .getPublicUrl(`${user.id}/avatar.jpg`)
// data.publicUrl = 'https://...'
```

### Signed URL (for private buckets)
```ts
const { data, error } = await supabase.storage
  .from('private-docs')
  .createSignedUrl(`${user.id}/doc.pdf`, 3600)  // expires in 1 hour
```

### Storage Bucket Policies (SQL)
```sql
-- Allow authenticated users to upload to their own folder
CREATE POLICY "Users upload own avatar"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);
```

---

## Edge Functions

### Invoking from Client
```ts
const { data, error } = await supabase.functions.invoke('send-email', {
  body: { to: 'user@example.com', subject: 'Hello' }
})
```

### Edge Function Structure (Deno)
```ts
// supabase/functions/send-email/index.ts
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

serve(async (req) => {
  const { to, subject } = await req.json()

  // Create service-role client for admin access
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  // ... do work

  return new Response(JSON.stringify({ success: true }), {
    headers: { 'Content-Type': 'application/json' }
  })
})
```

### Edge Function Secrets
```bash
supabase secrets set RESEND_API_KEY=your-key
# Access in function: Deno.env.get('RESEND_API_KEY')
```

---

## Supabase Integration Checklist
- [ ] Supabase client initialized correctly for browser vs. server context
- [ ] RLS enabled and policies defined for all tables
- [ ] Auth verified server-side (`getUser()`) before privileged operations
- [ ] Environment variables set correctly (anon key public, service role private)
- [ ] All queries handle `error` responses explicitly
- [ ] Realtime subscriptions cleaned up on component unmount
- [ ] Storage bucket policies defined for user isolation
- [ ] Edge functions use the service role key for admin operations
- [ ] TypeScript types generated from schema (`supabase gen types typescript`)
- [ ] Migrations in version control (`supabase/migrations/`)


# 09 - Backend & Supabase Schema

## Live Project
- **URL**: `https://rhgkzburharyjrfxtwzr.supabase.co`
- **Auth**: Service Role Secret & Anon Key provided.

## SQL Migration (Run in Supabase SQL Editor)

```sql
-- 1. Create Products Table
CREATE TABLE IF NOT EXISTS public.products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    dna JSONB NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create Content Queue Table
CREATE TABLE IF NOT EXISTS public.content_queue (
    id TEXT PRIMARY KEY,
    platform TEXT NOT NULL,
    content TEXT NOT NULL,
    image_url TEXT,
    scheduled_at TIMESTAMPTZ NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('DRAFT', 'READY', 'SENT', 'FAILED')),
    logs JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create Vault for Tokens (Encrypted Table)
CREATE TABLE IF NOT EXISTS public.vault_tokens (
    platform TEXT PRIMARY KEY,
    access_token TEXT NOT NULL,
    refresh_token TEXT,
    expires_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Enable RLS (Optional for Personal Tool, but good practice)
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vault_tokens ENABLE ROW LEVEL SECURITY;

-- Allow all for now (Internal personal tool)
CREATE POLICY "Allow all" ON public.products FOR ALL USING (true);
CREATE POLICY "Allow all" ON public.content_queue FOR ALL USING (true);
CREATE POLICY "Allow all" ON public.vault_tokens FOR ALL USING (true);
```

## Security Strategy
The `X Client Secret` and `Service Role Secret` must be added as **Secrets** in the Supabase Dashboard (Settings -> Edge Functions) as `X_CLIENT_SECRET` and `SUPABASE_SERVICE_ROLE_KEY`. This ensures they never touch the client's browser.

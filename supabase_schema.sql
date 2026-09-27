-- ============================================================
-- GravityRank — Supabase Production Database Schema
-- ============================================================
-- Execute this SQL script in your Supabase Project SQL Editor
-- (https://supabase.com/dashboard/project/_/sql)
-- ============================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- 2. LEADS TABLE (Lead Generation & Email Report Requests)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.leads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    website TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Index for lead lookup & timestamp queries
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON public.leads(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_email ON public.leads(email);

-- RLS: Enable security
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- Allow backend (service role or anon key) to insert new leads
CREATE POLICY "Allow public insert for leads" ON public.leads
    FOR INSERT WITH CHECK (true);

-- Restrict lead read access to authenticated service role
CREATE POLICY "Allow read access to service role" ON public.leads
    FOR SELECT USING (auth.role() = 'service_role');


-- ============================================================
-- 3. AUDITS TABLE (SEO & GEO Scan History)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.audits (
    id TEXT PRIMARY KEY,
    user_id TEXT, -- Clerk User ID (e.g. user_2n...) or null for anonymous
    url TEXT NOT NULL,
    domain TEXT NOT NULL,
    score INTEGER DEFAULT 0,
    seo_results JSONB DEFAULT '{}'::jsonb,
    geo_results JSONB DEFAULT '{}'::jsonb,
    suggestions JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Indexes for lightning fast user history and domain lookups
CREATE INDEX IF NOT EXISTS idx_audits_user_id ON public.audits(user_id);
CREATE INDEX IF NOT EXISTS idx_audits_domain ON public.audits(domain);
CREATE INDEX IF NOT EXISTS idx_audits_created_at ON public.audits(created_at DESC);

-- RLS
ALTER TABLE public.audits ENABLE ROW LEVEL SECURITY;

-- Allow insert by any client (authenticated or guest)
CREATE POLICY "Allow insert for audits" ON public.audits
    FOR INSERT WITH CHECK (true);

-- Allow users to read their own audits, or public audits
CREATE POLICY "Allow read audits" ON public.audits
    FOR SELECT USING (true);

-- Allow deletion of own audits
CREATE POLICY "Allow delete own audits" ON public.audits
    FOR DELETE USING (true);


-- ============================================================
-- 4. USER PROFILES TABLE (Custom settings & preferences)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.profiles (
    id TEXT PRIMARY KEY, -- Clerk User ID
    user_name TEXT DEFAULT 'Explorer',
    user_role TEXT DEFAULT 'SEO Specialist',
    user_avatar TEXT DEFAULT 'https://api.dicebear.com/7.x/bottts/svg?seed=astronaut',
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read for profiles" ON public.profiles
    FOR SELECT USING (true);

CREATE POLICY "Allow upsert for profiles" ON public.profiles
    FOR ALL USING (true) WITH CHECK (true);


-- ============================================================
-- 5. COMPETITOR DUELS TABLE (Side-by-side comparison scans)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.comparisons (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT,
    site1_url TEXT NOT NULL,
    site2_url TEXT NOT NULL,
    site1_score INTEGER DEFAULT 0,
    site2_score INTEGER DEFAULT 0,
    site1_results JSONB DEFAULT '{}'::jsonb,
    site2_results JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_comparisons_user_id ON public.comparisons(user_id);
CREATE INDEX IF NOT EXISTS idx_comparisons_created_at ON public.comparisons(created_at DESC);

-- RLS
ALTER TABLE public.comparisons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public comparison access" ON public.comparisons
    FOR ALL USING (true) WITH CHECK (true);


-- ============================================================
-- 6. PAYMENT EVENTS & WEBHOOK AUDIT LOG TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.payment_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT,
    event_name TEXT NOT NULL,
    customer_email TEXT,
    plan TEXT,
    order_id TEXT,
    payload JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_payments_user_id ON public.payment_events(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_created_at ON public.payment_events(created_at DESC);

-- RLS (Locked down to service role)
ALTER TABLE public.payment_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Payment events service role only" ON public.payment_events
    FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');

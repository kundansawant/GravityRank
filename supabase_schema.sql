-- ============================================================
-- GravityRank — Supabase Production Database Schema
-- ============================================================
-- Execute this SQL script in your Supabase Project SQL Editor
-- (https://supabase.com/dashboard/project/_/sql)
--
-- SECURITY MODEL (2026-12-10): Users authenticate with Clerk, not
-- Supabase Auth. Therefore NO anon/authenticated direct table access is
-- granted. The FastAPI backend accesses everything with the service-role
-- key after validating the Clerk JWT and scoping by user_id.
-- The only public-write exception is `leads` INSERT (rate-limited in the
-- backend). See AGENTS.md.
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

CREATE INDEX IF NOT EXISTS idx_leads_created_at ON public.leads(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_email ON public.leads(email);

ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- Public insert only (lead capture form); all reads are service-role only.
DROP POLICY IF EXISTS "Allow public insert for leads" ON public.leads;
CREATE POLICY "Allow public insert for leads" ON public.leads
    FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow read access to service role" ON public.leads;
CREATE POLICY "Leads service role only" ON public.leads
    FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');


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

CREATE INDEX IF NOT EXISTS idx_audits_user_id ON public.audits(user_id);
CREATE INDEX IF NOT EXISTS idx_audits_domain ON public.audits(domain);
CREATE INDEX IF NOT EXISTS idx_audits_created_at ON public.audits(created_at DESC);

ALTER TABLE public.audits ENABLE ROW LEVEL SECURITY;

-- Service-role only. The backend validates the Clerk JWT and filters by
-- user_id for every history read/delete.
DROP POLICY IF EXISTS "Allow insert for audits" ON public.audits;
DROP POLICY IF EXISTS "Allow read audits" ON public.audits;
DROP POLICY IF EXISTS "Allow delete own audits" ON public.audits;
CREATE POLICY "Audits service role only" ON public.audits
    FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');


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

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read for profiles" ON public.profiles;
DROP POLICY IF EXISTS "Allow upsert for profiles" ON public.profiles;
CREATE POLICY "Profiles service role only" ON public.profiles
    FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');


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

ALTER TABLE public.comparisons ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public comparison access" ON public.comparisons;
CREATE POLICY "Comparisons service role only" ON public.comparisons
    FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');


-- ============================================================
-- 6. PAYMENT EVENTS & WEBHOOK AUDIT LOG TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.payment_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT,
    provider TEXT DEFAULT 'dodo',        -- 'dodo' | 'admin'
    event_id TEXT,                        -- provider webhook id (idempotency key) | NULL
    event_name TEXT NOT NULL,
    customer_email TEXT,
    plan TEXT,
    order_id TEXT,
    payload JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Migration-safe for existing DBs:
ALTER TABLE public.payment_events ADD COLUMN IF NOT EXISTS provider TEXT DEFAULT 'dodo';
ALTER TABLE public.payment_events ADD COLUMN IF NOT EXISTS event_id TEXT;

CREATE INDEX IF NOT EXISTS idx_payments_user_id ON public.payment_events(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_created_at ON public.payment_events(created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS uq_payment_events_provider_event
    ON public.payment_events(provider, event_id) WHERE event_id IS NOT NULL;

ALTER TABLE public.payment_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Payment events service role only" ON public.payment_events;
CREATE POLICY "Payment events service role only" ON public.payment_events
    FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');


-- ============================================================
-- 7. USER ENTITLEMENTS (authoritative plan & quota state)
--    Mirrors PLAN_LIMITS in backend/services/entitlements.py.
--    Clerk public metadata is only a display mirror.
-- ============================================================
CREATE TABLE IF NOT EXISTS public.user_entitlements (
    user_id TEXT PRIMARY KEY,          -- Clerk User ID
    plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free','pro','agency')),
    audit_count INTEGER NOT NULL DEFAULT 0,
    fix_count INTEGER NOT NULL DEFAULT 0,
    billing_reset_date DATE,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.user_entitlements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Entitlements service role only" ON public.user_entitlements
    FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');

-- Transactional quota consumption (row-locked, race-safe).
-- Returns the updated row, or NULL when the quota is exhausted.
CREATE OR REPLACE FUNCTION public.consume_usage(p_user_id TEXT, p_kind TEXT)
RETURNS public.user_entitlements
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_row public.user_entitlements;
    v_limit INTEGER;
    v_current INTEGER;
BEGIN
    INSERT INTO public.user_entitlements (user_id)
    VALUES (p_user_id)
    ON CONFLICT (user_id) DO NOTHING;

    SELECT * INTO v_row FROM public.user_entitlements WHERE user_id = p_user_id FOR UPDATE;

    -- Roll the billing period if it has elapsed.
    IF v_row.billing_reset_date IS NOT NULL AND CURRENT_DATE > v_row.billing_reset_date THEN
        v_row.audit_count := 0;
        v_row.fix_count := 0;
        v_row.billing_reset_date := CURRENT_DATE + INTERVAL '30 days';
    END IF;
    IF v_row.billing_reset_date IS NULL THEN
        v_row.billing_reset_date := CURRENT_DATE + INTERVAL '30 days';
    END IF;

    IF p_kind = 'audit' THEN
        v_limit := CASE v_row.plan WHEN 'free' THEN 4 WHEN 'pro' THEN 10 ELSE NULL END;
        v_current := v_row.audit_count;
        IF v_limit IS NOT NULL AND v_current >= v_limit THEN
            RETURN NULL;
        END IF;
        v_row.audit_count := v_row.audit_count + 1;
    ELSIF p_kind = 'fix' THEN
        v_limit := CASE v_row.plan WHEN 'free' THEN 0 WHEN 'pro' THEN 15 ELSE NULL END;
        v_current := v_row.fix_count;
        IF v_limit IS NOT NULL AND v_current >= v_limit THEN
            RETURN NULL;
        END IF;
        v_row.fix_count := v_row.fix_count + 1;
    ELSE
        RAISE EXCEPTION 'unknown usage kind: %', p_kind;
    END IF;

    UPDATE public.user_entitlements
    SET audit_count = v_row.audit_count,
        fix_count = v_row.fix_count,
        billing_reset_date = v_row.billing_reset_date,
        updated_at = TIMEZONE('utc'::text, NOW())
    WHERE user_id = p_user_id
    RETURNING * INTO v_row;

    RETURN v_row;
END;
$$;


-- ============================================================
-- 8. AUDIT JOBS (durable queue + 1-hour result cache)
--    Completed rows double as the cache (see services/job_store.py).
-- ============================================================
CREATE TABLE IF NOT EXISTS public.audit_jobs (
    id TEXT PRIMARY KEY,               -- job uuid (also the audits.id)
    user_id TEXT,                      -- Clerk User ID (owner)
    url TEXT NOT NULL,
    competitor_url TEXT,
    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending','processing','completed','failed')),
    result JSONB,
    error TEXT,
    attempts INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_audit_jobs_status_created
    ON public.audit_jobs(status, created_at);
CREATE INDEX IF NOT EXISTS idx_audit_jobs_cache
    ON public.audit_jobs(url, competitor_url, status, created_at DESC);

ALTER TABLE public.audit_jobs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Audit jobs service role only" ON public.audit_jobs
    FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');

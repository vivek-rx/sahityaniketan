-- ====================================================================
-- SAHITYA NIKETAN — PRE-LAUNCH SUPABASE SQL (ONE-CLICK COMBINED)
-- Run in: Supabase Dashboard → SQL Editor → New Query → Paste → Run
--
-- Combines these 4 idempotent migrations (all safe to re-run):
--   1. supabase/migrations/20261113_phase0_forms.sql
--   2. supabase/migrations/20261115_committee_photos.sql
--   3. supabase/migrations/20261229_admin_security_hardening.sql
--   4. supabase/migrations/20261230_live_cms_and_pages.sql
--
-- After running this SQL:
--   • Dashboard → Authentication → URL Configuration → Redirect URLs:
--       - http://localhost:3000/admin/login?mode=reset
--       - https://desk.sahityaniketan.org/admin/login?mode=reset
--   • Optional cleanup (qa-app-test@example.com is already deactivated
--     with is_active = false): delete it from admin_users + Auth → Users
--     once you confirm you no longer need that test row.
-- ====================================================================

-- --------------------------------------------------------------------
-- 1) PHASE 0 PUBLIC FORMS (20261113_phase0_forms.sql)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contact_submissions (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT NOT NULL,
  email         TEXT NOT NULL,
  phone         TEXT,
  subject       TEXT,
  message       TEXT NOT NULL,
  status        TEXT DEFAULT 'unread' CHECK (status IN ('unread','read','replied','archived')),
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.contact_submissions
  ADD COLUMN IF NOT EXISTS consent_given BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS consent_version TEXT,
  ADD COLUMN IF NOT EXISTS consent_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS locale TEXT;

CREATE TABLE IF NOT EXISTS public.book_requests (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  book_title    TEXT NOT NULL,
  author        TEXT,
  requested_by  TEXT NOT NULL,
  phone         TEXT,
  email         TEXT,
  status        TEXT DEFAULT 'pending' CHECK (status IN ('pending','approved','procured','rejected')),
  notes         TEXT,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.book_requests
  ADD COLUMN IF NOT EXISTS consent_given BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS consent_version TEXT,
  ADD COLUMN IF NOT EXISTS consent_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS locale TEXT;

CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email           TEXT NOT NULL UNIQUE,
  status          TEXT NOT NULL DEFAULT 'subscribed'
                  CHECK (status IN ('subscribed','unsubscribed')),
  consent_given   BOOLEAN NOT NULL DEFAULT FALSE,
  consent_version TEXT,
  consent_at      TIMESTAMPTZ,
  source          TEXT DEFAULT 'footer',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.event_rsvps (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_title     TEXT NOT NULL,
  event_date      TEXT,
  event_time      TEXT,
  venue           TEXT,
  name            TEXT NOT NULL,
  phone           TEXT,
  attendees       INT NOT NULL DEFAULT 1 CHECK (attendees BETWEEN 1 AND 10),
  consent_given   BOOLEAN NOT NULL DEFAULT FALSE,
  consent_version TEXT,
  consent_at      TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.members
  ADD COLUMN IF NOT EXISTS consent_given BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS consent_version TEXT,
  ADD COLUMN IF NOT EXISTS consent_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS id_type TEXT,
  ADD COLUMN IF NOT EXISTS locale TEXT;

ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.book_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_rsvps ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public insert to book_requests" ON public.book_requests;
DROP POLICY IF EXISTS "Allow public insert to contact_submissions" ON public.contact_submissions;
DROP POLICY IF EXISTS "Allow admin full access to book_requests" ON public.book_requests;
DROP POLICY IF EXISTS "Allow admin full access to contact_submissions" ON public.contact_submissions;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.contact_submissions TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.book_requests TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.newsletter_subscribers TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.event_rsvps TO service_role;

CREATE INDEX IF NOT EXISTS contact_submissions_created_at_idx
  ON public.contact_submissions (created_at DESC);
CREATE INDEX IF NOT EXISTS contact_submissions_status_idx
  ON public.contact_submissions (status);
CREATE INDEX IF NOT EXISTS book_requests_created_at_idx
  ON public.book_requests (created_at DESC);
CREATE INDEX IF NOT EXISTS book_requests_status_idx
  ON public.book_requests (status);
CREATE INDEX IF NOT EXISTS newsletter_subscribers_created_at_idx
  ON public.newsletter_subscribers (created_at DESC);
CREATE INDEX IF NOT EXISTS event_rsvps_created_at_idx
  ON public.event_rsvps (created_at DESC);
CREATE INDEX IF NOT EXISTS members_status_idx
  ON public.members (status);

-- --------------------------------------------------------------------
-- 2) COMMITTEE PHOTOS (20261115_committee_photos.sql)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.committee_photos (
  member_slug text PRIMARY KEY,
  image_url text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.committee_photos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "committee_photos_public_read" ON public.committee_photos;
CREATE POLICY "committee_photos_public_read"
  ON public.committee_photos
  FOR SELECT
  USING (true);

-- --------------------------------------------------------------------
-- 3) ADMIN / PUBLIC SECURITY HARDENING (20261229_admin_security_hardening.sql)
-- --------------------------------------------------------------------
DROP POLICY IF EXISTS "choice_votes_public_insert" ON public.choice_votes;
DROP POLICY IF EXISTS ratings_any_insert ON public.book_ratings;
DROP POLICY IF EXISTS audit_any_insert ON public.audit_log;

DROP POLICY IF EXISTS settings_public_read ON public.site_settings;
CREATE POLICY settings_public_read
  ON public.site_settings
  FOR SELECT
  TO anon, authenticated
  USING (
    key IN (
      'daily_sticky_banner',
      'library_testimonials_list',
      'choice_awards_voting_open',
      'library_name',
      'library_name_en',
      'library_city',
      'library_phone',
      'library_email',
      'library_hours',
      'established_year',
      'total_books_display',
      'total_members_display',
      'hero_tagline'
    )
  );

-- --------------------------------------------------------------------
-- 4) LIVE WORD-STYLE CMS & CUSTOM PAGES (20261230_live_cms_and_pages.sql)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.site_content_overrides (
  content_key text NOT NULL,
  lang text NOT NULL CHECK (lang IN ('mr', 'hi', 'en')),
  kind text NOT NULL DEFAULT 'text' CHECK (kind IN ('text', 'html', 'image')),
  value text NOT NULL,
  previous_value text,
  updated_by text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (content_key, lang)
);

ALTER TABLE public.site_content_overrides ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "site_content_overrides_public_read" ON public.site_content_overrides;
CREATE POLICY "site_content_overrides_public_read"
  ON public.site_content_overrides
  FOR SELECT
  USING (true);

CREATE TABLE IF NOT EXISTS public.custom_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title_mr text NOT NULL,
  title_hi text NOT NULL DEFAULT '',
  title_en text NOT NULL DEFAULT '',
  subtitle_mr text NOT NULL DEFAULT '',
  subtitle_hi text NOT NULL DEFAULT '',
  subtitle_en text NOT NULL DEFAULT '',
  blocks jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_published boolean NOT NULL DEFAULT false,
  created_by text,
  updated_by text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.custom_pages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "custom_pages_public_read_published" ON public.custom_pages;
CREATE POLICY "custom_pages_public_read_published"
  ON public.custom_pages
  FOR SELECT
  USING (is_published = true);

CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  new.updated_at = now();
  return new;
END;
$$;

DROP TRIGGER IF EXISTS trg_custom_pages_updated_at ON public.custom_pages;
CREATE TRIGGER trg_custom_pages_updated_at
  BEFORE UPDATE ON public.custom_pages
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Force PostgREST schema cache reload so new tables work immediately
NOTIFY pgrst, 'reload schema';

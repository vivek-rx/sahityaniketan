-- ============================================================
-- Admin / public security hardening
-- Run this in the Supabase SQL Editor (Dashboard → SQL → New query).
-- ============================================================
--
-- Context:
--   * Choice-award votes and reader reviews are now written by server routes
--     using the service-role client after validation + rate limiting, so the
--     browser anon key no longer needs open INSERT policies on those tables.
--   * Audit log entries are written by /admin server actions after
--     requireAdmin(); the browser has no reason to insert audit rows directly.
--   * site_settings is publicly readable only for the keys the public site
--     actually needs; admin-only settings stay behind RLS/service role.

-- 1) Choice votes: no direct anon/authenticated inserts (POST /api/awards
--    verifies voting-open + nominee + rate limit, then inserts via service role).
drop policy if exists "choice_votes_public_insert" on public.choice_votes;

-- 2) Reader book reviews: POST through createBookReview server action only.
drop policy if exists ratings_any_insert on public.book_ratings;

-- 3) Audit log: writes only from authenticated admin server actions.
drop policy if exists audit_any_insert on public.audit_log;

-- 4) Site settings: expose only public display keys to anon/authenticated.
drop policy if exists settings_public_read on public.site_settings;
create policy settings_public_read
  on public.site_settings
  for select
  to anon, authenticated
  using (
    key in (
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

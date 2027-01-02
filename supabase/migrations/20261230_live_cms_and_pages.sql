-- ============================================================
-- Live Word-Style CMS & Custom Pages Builder
-- Run this in the Supabase SQL Editor (Dashboard → SQL → New query).
-- ============================================================

-- 1) Inline text/rich-text/image overrides keyed by (content_key, lang)
create table if not exists public.site_content_overrides (
  content_key text not null,
  lang text not null check (lang in ('mr', 'hi', 'en')),
  kind text not null default 'text' check (kind in ('text', 'html', 'image')),
  value text not null,
  previous_value text,
  updated_by text,
  updated_at timestamptz not null default now(),
  primary key (content_key, lang)
);

alter table public.site_content_overrides enable row level security;

drop policy if exists "site_content_overrides_public_read" on public.site_content_overrides;
create policy "site_content_overrides_public_read"
  on public.site_content_overrides
  for select
  using (true);

-- Writes happen exclusively via authenticated server actions (service role)
-- after requireRole(['super_admin', 'librarian']).

-- 2) WordPress-style custom pages managed from /admin/pages -> /p/[slug]
create table if not exists public.custom_pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title_mr text not null,
  title_hi text not null default '',
  title_en text not null default '',
  subtitle_mr text not null default '',
  subtitle_hi text not null default '',
  subtitle_en text not null default '',
  blocks jsonb not null default '[]'::jsonb,
  is_published boolean not null default false,
  created_by text,
  updated_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.custom_pages enable row level security;

drop policy if exists "custom_pages_public_read_published" on public.custom_pages;
create policy "custom_pages_public_read_published"
  on public.custom_pages
  for select
  using (is_published = true);

-- Keep updated_at fresh on updates
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_custom_pages_updated_at on public.custom_pages;
create trigger trg_custom_pages_updated_at
  before update on public.custom_pages
  for each row execute function public.touch_updated_at();

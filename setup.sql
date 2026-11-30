-- =====================================================================
-- VINAY PORTFOLIO: Supabase setup
-- Supabase Dashboard > SQL Editor > New query > paste this > Run.
-- Admin email must match the email of the Supabase Auth user. Safe to re-run.
-- =====================================================================

-- 1) Who is the admin? (must match the email of your Supabase Auth user)
create or replace function public.is_portfolio_admin()
returns boolean language sql stable as $$
  select (auth.jwt() ->> 'email') = 'vinayhosur2604@gmail.com'
$$;

-- 2) Projects table
create table if not exists public.projects (
  id              uuid primary key default gen_random_uuid(),
  title           text not null,
  description     text,
  live_url        text,
  github_url      text,
  tech_stack      text[] default '{}',
  category        text,
  cover_image_url text,
  preview_source  text,              -- screenshot | og | upload (how the thumbnail was obtained)
  featured        boolean default false,
  published       boolean default false,
  created_at      timestamptz default now()
);

-- If you already had a projects table, these add anything missing:
alter table public.projects add column if not exists description     text;
alter table public.projects add column if not exists live_url        text;
alter table public.projects add column if not exists github_url      text;
alter table public.projects add column if not exists tech_stack      text[] default '{}';
alter table public.projects add column if not exists category        text;
alter table public.projects add column if not exists cover_image_url text;
alter table public.projects add column if not exists preview_source  text;
alter table public.projects add column if not exists featured        boolean default false;
alter table public.projects add column if not exists published       boolean default false;
alter table public.projects add column if not exists created_at      timestamptz default now();

-- 3) Row Level Security: visitors read published only, admin does everything
alter table public.projects enable row level security;

drop policy if exists "public reads published" on public.projects;
create policy "public reads published" on public.projects
  for select using (published = true);

drop policy if exists "admin manages projects" on public.projects;
create policy "admin manages projects" on public.projects
  for all to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

-- 4) Image storage bucket (public read, admin write)
insert into storage.buckets (id, name, public)
values ('project-images', 'project-images', true)
on conflict (id) do nothing;

drop policy if exists "public reads project images" on storage.objects;
create policy "public reads project images" on storage.objects
  for select using (bucket_id = 'project-images');

drop policy if exists "admin writes project images" on storage.objects;
create policy "admin writes project images" on storage.objects
  for all to authenticated
  using (bucket_id = 'project-images' and public.is_portfolio_admin())
  with check (bucket_id = 'project-images' and public.is_portfolio_admin());

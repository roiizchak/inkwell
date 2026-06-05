-- Inkwell schema: profiles, orders, attachments, RLS, triggers, storage.
-- Single-client model: every row is owned by one auth user; RLS enforces isolation.

-- ── Enums ──────────────────────────────────────────────────────────────────
create type public.content_type as enum ('blog', 'article', 'email', 'landing', 'other');
create type public.order_status as enum ('draft', 'submitted', 'in_progress', 'review', 'completed', 'cancelled');
create type public.order_priority as enum ('low', 'normal', 'high', 'urgent');
create type public.order_tone as enum ('professional', 'casual', 'friendly', 'authoritative', 'playful', 'technical');

-- ── Profiles (1:1 with auth.users) ─────────────────────────────────────────
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text not null default '',
  company text,
  default_tone public.order_tone,
  email_notifications boolean not null default true,
  theme text not null default 'system',
  created_at timestamptz not null default now()
);

-- ── Orders ─────────────────────────────────────────────────────────────────
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  title text not null,
  content_type public.content_type not null,
  word_count int,
  status public.order_status not null default 'draft',
  priority public.order_priority not null default 'normal',
  due_date date,
  brief text,
  keywords text[] not null default '{}',
  tone public.order_tone,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index orders_user_id_created_at_idx on public.orders (user_id, created_at desc);

-- ── Attachments ──────────────────────────────────────────────────────────────
create table public.order_attachments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  file_path text not null,
  file_name text,
  created_at timestamptz not null default now()
);

create index order_attachments_order_id_idx on public.order_attachments (order_id);

-- ── updated_at trigger ───────────────────────────────────────────────────────
create function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- ── Auto-create profile on signup ────────────────────────────────────────────
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── Row Level Security ───────────────────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.orders enable row level security;
alter table public.order_attachments enable row level security;

-- profiles: owner only
create policy "profiles_select_own" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);
create policy "profiles_update_own" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- orders: owner only
create policy "orders_select_own" on public.orders
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "orders_insert_own" on public.orders
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "orders_update_own" on public.orders
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "orders_delete_own" on public.orders
  for delete to authenticated using ((select auth.uid()) = user_id);

-- attachments: owner only
create policy "attachments_select_own" on public.order_attachments
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "attachments_insert_own" on public.order_attachments
  for insert to authenticated with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.orders o
      where o.id = order_id and o.user_id = (select auth.uid())
    )
  );
create policy "attachments_delete_own" on public.order_attachments
  for delete to authenticated using ((select auth.uid()) = user_id);

-- ── Storage: private attachments bucket, files namespaced by user id ──────────
insert into storage.buckets (id, name, public)
values ('attachments', 'attachments', false)
on conflict (id) do nothing;

-- Files live under "<user_id>/<order_id>/<filename>"; first path segment must be the owner.
create policy "attachments_storage_select_own" on storage.objects
  for select to authenticated
  using (bucket_id = 'attachments' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "attachments_storage_insert_own" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'attachments' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "attachments_storage_delete_own" on storage.objects
  for delete to authenticated
  using (bucket_id = 'attachments' and (storage.foldername(name))[1] = (select auth.uid())::text);

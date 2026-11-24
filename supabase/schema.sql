-- Skema database Web Event SMK Karya Guna 2 Bekasi
-- Jalankan seluruh file ini di Supabase Dashboard > SQL Editor.
-- Aman dijalankan ulang (idempotent sebisa mungkin).

create extension if not exists "pgcrypto";

-- ============================================================
-- Tabel
-- ============================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  full_name text,
  role text not null default 'peserta' check (role in ('admin', 'peserta')),
  created_at timestamptz not null default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  poster_url text,
  location text,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  quota integer,
  registration_open boolean not null default true,
  certificate_template_url text,
  signatory_name text,
  signatory_title text,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  certificate_name text not null,
  phone text,
  institution text,
  status text not null default 'terdaftar' check (status in ('terdaftar', 'ditolak', 'selesai')),
  registered_at timestamptz not null default now(),
  completed_at timestamptz,
  unique (event_id, user_id)
);

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  registration_id uuid not null unique references public.registrations (id) on delete cascade,
  certificate_number text not null unique,
  verification_token text not null unique,
  pdf_path text,
  issued_at timestamptz not null default now(),
  revoked_at timestamptz
);

create table if not exists public.settings (
  id integer primary key check (id = 1),
  default_template_url text,
  default_signatory_name text,
  default_signatory_title text,
  signature_url text,
  updated_at timestamptz not null default now()
);

insert into public.settings (id) values (1) on conflict (id) do nothing;

-- ============================================================
-- Profil otomatis setiap ada user yang masuk pertama kali
-- ============================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- Fungsi bantu: apakah user yang sedang login adalah admin
-- ============================================================

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- ============================================================
-- Verifikasi sertifikat publik.
-- Hanya menerima nomor sertifikat dan mengembalikan data seperlunya,
-- supaya isi tabel tidak bisa dibaca dari luar.
-- ============================================================

create or replace function public.verify_certificate(p_number text)
returns table (
  certificate_number text,
  participant_name text,
  event_title text,
  issued_at timestamptz,
  revoked_at timestamptz
)
language sql
security definer
set search_path = public
stable
as $$
  select c.certificate_number, r.certificate_name, e.title, c.issued_at, c.revoked_at
  from public.certificates c
  join public.registrations r on r.id = c.registration_id
  join public.events e on e.id = r.event_id
  where c.certificate_number = p_number;
$$;

-- ============================================================
-- Row Level Security
-- ============================================================

alter table public.profiles enable row level security;
alter table public.events enable row level security;
alter table public.registrations enable row level security;
alter table public.certificates enable row level security;
alter table public.settings enable row level security;

-- profiles: user membaca profilnya sendiri, admin membaca semua.
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

-- events: publik boleh membaca, hanya admin yang menulis.
drop policy if exists "events_select_public" on public.events;
create policy "events_select_public" on public.events
  for select using (true);

drop policy if exists "events_write_admin" on public.events;
create policy "events_write_admin" on public.events
  for all using (public.is_admin()) with check (public.is_admin());

-- registrations: peserta hanya melihat miliknya, admin melihat semua.
drop policy if exists "registrations_select_own" on public.registrations;
create policy "registrations_select_own" on public.registrations
  for select using (auth.uid() = user_id or public.is_admin());

drop policy if exists "registrations_insert_own" on public.registrations;
create policy "registrations_insert_own" on public.registrations
  for insert with check (auth.uid() = user_id);

drop policy if exists "registrations_update_admin" on public.registrations;
create policy "registrations_update_admin" on public.registrations
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "registrations_delete_admin" on public.registrations;
create policy "registrations_delete_admin" on public.registrations
  for delete using (public.is_admin());

-- certificates: pemilik dan admin yang bisa membaca. Penerbitan dan
-- pencabutan dilakukan server dengan service role key.
drop policy if exists "certificates_select_owner" on public.certificates;
create policy "certificates_select_owner" on public.certificates
  for select using (
    public.is_admin()
    or exists (
      select 1 from public.registrations r
      where r.id = registration_id and r.user_id = auth.uid()
    )
  );

-- settings: publik boleh membaca (perlu untuk template bawaan), admin menulis.
drop policy if exists "settings_select_public" on public.settings;
create policy "settings_select_public" on public.settings
  for select using (true);

drop policy if exists "settings_write_admin" on public.settings;
create policy "settings_write_admin" on public.settings
  for all using (public.is_admin()) with check (public.is_admin());

-- ============================================================
-- Storage: bucket poster (publik), aset template (publik),
-- dan sertifikat (privat, hanya lewat tautan bertanda tangan).
-- ============================================================

insert into storage.buckets (id, name, public)
values ('posters', 'posters', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('assets', 'assets', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('certificates', 'certificates', false)
on conflict (id) do nothing;

drop policy if exists "posters_public_read" on storage.objects;
create policy "posters_public_read" on storage.objects
  for select using (bucket_id = 'posters');

drop policy if exists "posters_admin_write" on storage.objects;
create policy "posters_admin_write" on storage.objects
  for all using (bucket_id = 'posters' and public.is_admin())
  with check (bucket_id = 'posters' and public.is_admin());

drop policy if exists "assets_public_read" on storage.objects;
create policy "assets_public_read" on storage.objects
  for select using (bucket_id = 'assets');

drop policy if exists "assets_admin_write" on storage.objects;
create policy "assets_admin_write" on storage.objects
  for all using (bucket_id = 'assets' and public.is_admin())
  with check (bucket_id = 'assets' and public.is_admin());

-- ============================================================================
-- SAFEGRID - Smart Emergency Alert & Response System
-- Complete Supabase PostgreSQL Schema, Triggers, RLS Policies & Realtime Setup
-- ============================================================================
-- Run this entire file in the Supabase Dashboard -> SQL Editor.
-- Safe to re-run (idempotent where possible).
-- ============================================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. TABLES
-- ============================================================================

-- 1.1 Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) >= 2),
  email text not null unique,
  phone text default '',
  role text not null default 'citizen' check (role in ('citizen', 'responder')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 1.2 Incidents
create table if not exists public.incidents (
  id uuid primary key default gen_random_uuid(),
  incident_code text not null unique default (
    'SG-' || to_char(now(), 'YYYY') || '-' || upper(substring(replace(gen_random_uuid()::text, '-', ''), 1, 6))
  ),
  user_id uuid not null references public.profiles (id) on delete cascade,
  reporter_name text not null default 'Citizen Reporter',
  reporter_phone text default '',
  category text not null check (category in (
    'Medical Emergency',
    'Fire Emergency',
    'Accident',
    'Natural Disaster',
    'Personal Safety',
    'Other Emergency'
  )),
  description text not null check (char_length(trim(description)) >= 5 and char_length(description) <= 2000),
  latitude double precision check (latitude is null or (latitude >= -90 and latitude <= 90)),
  longitude double precision check (longitude is null or (longitude >= -180 and longitude <= 180)),
  location_description text not null check (char_length(trim(location_description)) >= 3),
  priority text not null default 'High' check (priority in ('Critical', 'High', 'Medium', 'Low')),
  status text not null default 'Pending' check (status in ('Pending', 'Acknowledged', 'Responding', 'Resolved')),
  response_notes text default '',
  assigned_responder_id uuid references public.profiles (id) on delete set null,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_incidents_user_id on public.incidents (user_id);
create index if not exists idx_incidents_status on public.incidents (status);
create index if not exists idx_incidents_category on public.incidents (category);
create index if not exists idx_incidents_priority on public.incidents (priority);
create index if not exists idx_incidents_created_at on public.incidents (created_at desc);

-- 1.3 Emergency Contacts
create table if not exists public.emergency_contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  contact_name text not null check (char_length(trim(contact_name)) >= 2),
  phone text not null check (char_length(trim(phone)) >= 7),
  relationship text not null default 'Family',
  created_at timestamptz not null default now()
);

create index if not exists idx_emergency_contacts_user_id on public.emergency_contacts (user_id);

-- 1.4 Notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  incident_id uuid references public.incidents (id) on delete cascade,
  title text not null,
  message text not null,
  type text not null default 'info' check (type in ('info', 'alert', 'status', 'success')),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user_id on public.notifications (user_id, created_at desc);

-- ============================================================================
-- 2. HELPER FUNCTIONS & TRIGGERS
-- ============================================================================

-- 2.1 Check if current authenticated user is a responder (SECURITY DEFINER avoids RLS recursion)
create or replace function public.is_responder()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'responder'
  );
$$;

-- 2.2 Generic updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_incidents_updated_at on public.incidents;
create trigger trg_incidents_updated_at
  before update on public.incidents
  for each row execute function public.set_updated_at();

-- 2.3 Auto-create profile on Supabase Auth signup.
-- IMPORTANT SECURITY RULE: ALWAYS force role = 'citizen' on public signups!
-- Responders MUST be promoted manually via SQL Editor or server-side admin tooling.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, phone, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)),
    new.email,
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    'citizen'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2.4 Prevent non-service-role users from escalating their own role
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    -- Only allow when executed by postgres / service_role (auth.uid() is null in SQL Editor / service role)
    if auth.uid() is not null then
      raise exception 'Role changes are restricted to administrators.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_role on public.profiles;
create trigger trg_protect_profile_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();

-- 2.5 Automatically notify responders on new incident & citizen on status change
create or replace function public.notify_on_incident_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Notify all responders
  insert into public.notifications (user_id, incident_id, title, message, type)
  select
    p.id,
    new.id,
    'New ' || new.priority || ' Alert: ' || new.category,
    new.incident_code || ' reported at ' || new.location_description,
    'alert'
  from public.profiles p
  where p.role = 'responder';

  -- Confirm to reporting citizen
  insert into public.notifications (user_id, incident_id, title, message, type)
  values (
    new.user_id,
    new.id,
    'SOS Alert Submitted (' || new.incident_code || ')',
    'Your ' || new.category || ' report has been logged and queued for responders.',
    'info'
  );

  return new;
end;
$$;

drop trigger if exists trg_notify_incident_insert on public.incidents;
create trigger trg_notify_incident_insert
  after insert on public.incidents
  for each row execute function public.notify_on_incident_insert();

create or replace function public.notify_on_incident_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status is distinct from old.status then
    insert into public.notifications (user_id, incident_id, title, message, type)
    values (
      new.user_id,
      new.id,
      'Status Updated: ' || new.status,
      new.incident_code || ' (' || new.category || ') is now marked as ' || new.status ||
        case when coalesce(trim(new.response_notes), '') <> '' then '. Note: ' || left(new.response_notes, 120) else '.' end,
      case when new.status = 'Resolved' then 'success' else 'status' end
    );
  elsif new.response_notes is distinct from old.response_notes and coalesce(trim(new.response_notes), '') <> '' then
    insert into public.notifications (user_id, incident_id, title, message, type)
    values (
      new.user_id,
      new.id,
      'Responder Note Added',
      new.incident_code || ': ' || left(new.response_notes, 140),
      'info'
    );
  end if;
  return new;
end;
$$;

drop trigger if exists trg_notify_incident_update on public.incidents;
create trigger trg_notify_incident_update
  after update on public.incidents
  for each row execute function public.notify_on_incident_update();

-- ============================================================================
-- 3. ROW LEVEL SECURITY (RLS)
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.incidents enable row level security;
alter table public.emergency_contacts enable row level security;
alter table public.notifications enable row level security;

-- 3.1 Profiles Policies
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_responder());

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id and role = (select p.role from public.profiles p where p.id = auth.uid()));

-- 3.2 Incidents Policies
drop policy if exists "Citizens view own incidents; responders view all" on public.incidents;
create policy "Citizens view own incidents; responders view all"
  on public.incidents for select
  using (auth.uid() = user_id or public.is_responder());

drop policy if exists "Authenticated citizens can create own incidents" on public.incidents;
create policy "Authenticated citizens can create own incidents"
  on public.incidents for insert
  with check (auth.uid() = user_id);

drop policy if exists "Only responders can update incidents" on public.incidents;
create policy "Only responders can update incidents"
  on public.incidents for update
  using (public.is_responder())
  with check (public.is_responder());

drop policy if exists "Only responders can delete incidents" on public.incidents;
create policy "Only responders can delete incidents"
  on public.incidents for delete
  using (public.is_responder());

-- 3.3 Emergency Contacts Policies (private to owner)
drop policy if exists "Users manage own emergency contacts" on public.emergency_contacts;
create policy "Users manage own emergency contacts"
  on public.emergency_contacts for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3.4 Notifications Policies
drop policy if exists "Users view own notifications" on public.notifications;
create policy "Users view own notifications"
  on public.notifications for select
  using (auth.uid() = user_id);

drop policy if exists "Users update own notifications" on public.notifications;
create policy "Users update own notifications"
  on public.notifications for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users delete own notifications" on public.notifications;
create policy "Users delete own notifications"
  on public.notifications for delete
  using (auth.uid() = user_id);

-- Note: Notifications INSERT is handled by SECURITY DEFINER triggers above.
-- No broad public INSERT policy is exposed.

-- ============================================================================
-- 4. SUPABASE REALTIME PUBLICATION
-- ============================================================================

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'incidents'
  ) then
    alter publication supabase_realtime add table public.incidents;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'notifications'
  ) then
    alter publication supabase_realtime add table public.notifications;
  end if;
end $$;

-- ============================================================================
-- 5. SECURE RESPONDER PROVISIONING (RUN MANUALLY FOR TRUSTED ACCOUNTS)
-- ============================================================================
-- 1) Have the responder register normally via the SAFEGRID Register page.
-- 2) Run the SQL below in the Supabase SQL Editor (replace the email):
--
--    UPDATE public.profiles
--    SET role = 'responder'
--    WHERE email = 'responder@safegrid.demo';
--
-- Public users CANNOT run this query or change their own role from the app.
-- ============================================================================

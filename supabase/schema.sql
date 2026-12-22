-- Fleet Control: database schema for Supabase.
-- Run this once in the Supabase SQL editor, in the client's own project.

create extension if not exists "pgcrypto";

-- Who can sign in and what they are.
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  role text not null check (role in ('owner', 'driver')),
  full_name text
);

create table trucks (
  id uuid primary key default gen_random_uuid(),
  plate text unique not null,
  size text,
  status text not null default 'Idle' check (status in ('On trip', 'Idle', 'In repair')),
  km_per_l numeric(4, 2) not null default 3.5,
  odometer integer not null default 0,
  route text,
  off_route_km integer not null default 0,
  created_at timestamptz not null default now()
);

create table drivers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete set null,
  name text not null,
  id_number text unique,
  kra_pin text,
  phone text unique,
  truck_id uuid references trucks on delete set null,
  trips integer not null default 0,
  photo_path text,
  created_at timestamptz not null default now()
);

create table shifts (
  id uuid primary key default gen_random_uuid(),
  truck_id uuid not null references trucks,
  driver_id uuid not null references drivers,
  started_at timestamptz not null default now(),
  odo_start integer not null,
  photo_path text,
  stamp text
);

create table fuel_stops (
  id uuid primary key default gen_random_uuid(),
  truck_id uuid not null references trucks,
  driver_id uuid not null references drivers,
  at timestamptz not null default now(),
  place text,
  litres numeric(7, 1) not null,
  price_per_l numeric(6, 2) not null,
  odo_prev integer not null,
  odo integer not null,
  odo_photo_path text,
  pump_photo_path text,
  stamp text,
  reviewed boolean not null default false
);

create table incidents (
  id uuid primary key default gen_random_uuid(),
  truck_id uuid not null references trucks,
  driver_id uuid not null references drivers,
  kind text not null check (kind in ('Puncture', 'Breakdown', 'Police stop', 'Accident', 'Other')),
  at timestamptz not null default now(),
  place text,
  note text,
  cost integer,
  status text not null default 'Open' check (status in ('Open', 'Closed')),
  photo_path text,
  stamp text
);

create table settings (
  id integer primary key default 1 check (id = 1),
  fuel_flag_pct numeric(5, 2) not null default 10,
  off_route_km integer not null default 15,
  whatsapp boolean not null default true,
  daily boolean not null default true,
  photos boolean not null default true
);
insert into settings (id) values (1);

create index on fuel_stops (truck_id, at desc);
create index on incidents (truck_id, at desc);

-- Access rules. The owner sees everything. A driver sees and adds only entries for his own truck.
create or replace function is_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'owner');
$$;

create or replace function my_driver_id() returns uuid
language sql stable security definer set search_path = public as $$
  select id from drivers where user_id = auth.uid() limit 1;
$$;

create or replace function my_truck_id() returns uuid
language sql stable security definer set search_path = public as $$
  select truck_id from drivers where user_id = auth.uid() limit 1;
$$;

alter table profiles enable row level security;
alter table trucks enable row level security;
alter table drivers enable row level security;
alter table shifts enable row level security;
alter table fuel_stops enable row level security;
alter table incidents enable row level security;
alter table settings enable row level security;

create policy "own profile" on profiles for select using (id = auth.uid() or is_owner());
create policy "owner manages profiles" on profiles for all using (is_owner()) with check (is_owner());

create policy "owner all trucks" on trucks for all using (is_owner()) with check (is_owner());
create policy "driver sees own truck" on trucks for select using (id = my_truck_id());

create policy "owner all drivers" on drivers for all using (is_owner()) with check (is_owner());
create policy "driver sees self" on drivers for select using (id = my_driver_id());

create policy "owner all shifts" on shifts for all using (is_owner()) with check (is_owner());
create policy "driver own shifts" on shifts for select using (driver_id = my_driver_id());
create policy "driver adds own shift" on shifts for insert with check (driver_id = my_driver_id() and truck_id = my_truck_id());

create policy "owner all fuel" on fuel_stops for all using (is_owner()) with check (is_owner());
create policy "driver own fuel" on fuel_stops for select using (driver_id = my_driver_id());
create policy "driver adds own fuel" on fuel_stops for insert with check (driver_id = my_driver_id() and truck_id = my_truck_id());

create policy "owner all incidents" on incidents for all using (is_owner()) with check (is_owner());
create policy "driver own incidents" on incidents for select using (driver_id = my_driver_id());
create policy "driver adds own incident" on incidents for insert with check (driver_id = my_driver_id() and truck_id = my_truck_id());

create policy "owner settings" on settings for all using (is_owner()) with check (is_owner());
create policy "drivers read settings" on settings for select using (auth.uid() is not null);

-- Private storage for odometer, pump and incident photos.
insert into storage.buckets (id, name, public) values ('proofs', 'proofs', false);

create policy "signed in users upload proofs" on storage.objects
  for insert to authenticated with check (bucket_id = 'proofs');
create policy "owner reads proofs" on storage.objects
  for select to authenticated using (bucket_id = 'proofs' and is_owner());
create policy "driver reads own uploads" on storage.objects
  for select to authenticated using (bucket_id = 'proofs' and owner = auth.uid());

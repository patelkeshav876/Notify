-- =========================================================
-- JalGriha • Supabase Schema (3-Role Accounts + Multi-Hostel)
-- Paste this into Supabase Dashboard -> SQL Editor -> Run
-- =========================================================

-- 1. Properties / Hostels Table (Managed by Developer)
create table if not exists properties (
  id text primary key,
  property_name text not null default 'Shanti Niwas & Hostel',
  house_type text not null default 'Hostel + Flats (Mixed)',
  water_source text not null default 'Shared Borewell + Overhead Tank',
  water_timing text not null default 'Subah 7:00 AM & Shaam 6:30 PM',
  upi_or_payment_note text default 'owner@upi',
  house_rules text default 'Main gate raat 10:30 PM band hoga • Safai rakhein',
  has_food_facility boolean not null default false,
  motor_is_on boolean not null default false,
  motor_started_at timestamptz,
  motor_auto_off_minutes int not null default 30,
  motor_started_by text default 'Owner',
  updated_at timestamptz default now()
);

-- 2. Users / Accounts Table (Developer, Admin/Owner, Resident/Student)
create table if not exists app_users (
  id text primary key,
  name text not null,
  email text unique not null,
  phone text default '',
  password text not null,
  role text not null check (role in ('developer', 'admin', 'user')),
  property_id text references properties(id) on delete set null,
  room text default '',
  created_at timestamptz default now()
);

-- 3. Tenants & Rent / Electricity Schedule
create table if not exists tenants (
  id text primary key,
  property_id text default 'default-property',
  name text not null,
  phone text default '',
  room text not null,
  type text not null default 'Student Hostel',
  monthly_rent int not null default 0,
  due_day int not null default 1,
  rent_due_date date default '2026-12-05',
  electricity_due_date date default '2026-12-02',
  electricity_amount int default 0,
  prev_meter_reading int default 0,
  curr_meter_reading int default 0,
  meter_rate int default 9,
  payment_status text not null default 'Pending',
  id_verified boolean not null default false,
  created_at timestamptz default now()
);

-- 4. Hostel & Flat Complaints (Shikayat)
create table if not exists complaints (
  id text primary key,
  property_id text default 'default-property',
  tenant_name text not null,
  room text not null,
  category text not null,
  priority text not null default 'Normal',
  description text not null,
  photo_url text default '',
  status text not null default 'Open',
  owner_note text default '',
  deleted_at timestamptz default null,
  deleted_by text default null,
  created_at timestamptz default now()
);

-- 5. Aadhaar & ID Papers
create table if not exists documents (
  id text primary key,
  property_id text default 'default-property',
  tenant_name text not null,
  doc_type text not null,
  filename text not null,
  file_url text default '',
  aadhaar_masked text default '',
  status text not null default 'Pending Review',
  uploaded_at timestamptz default now()
);

-- 8. Hostel Mess / Khane ka Menu
create table if not exists mess_menu (
  property_id text primary key default 'default-property',
  breakfast text default 'Aloo Paratha + Dahi + Chai',
  lunch text default 'Dal Tadka + Chawal + 4 Roti + Sabzi',
  snacks text default 'Samosa / Chai + Biscuits',
  dinner text default 'Paneer Butter Masala + Roti + Salad',
  food_charges int default 0,
  mess_config jsonb,
  emergency_contacts jsonb,
  updated_at timestamptz default now()
);

-- 9. Hostel Leave & Late Entry Requests
create table if not exists leave_requests (
  id text primary key,
  property_id text default 'default-property',
  student_name text not null,
  room text not null,
  leave_type text not null default 'Late Entry',
  reason text not null,
  return_time text default '',
  status text not null default 'Pending',
  created_at timestamptz default now()
);

-- 6. Noticeboard (Zaroori Soochna)
create table if not exists notices (
  id text primary key,
  property_id text default 'default-property',
  title text not null,
  message text not null,
  priority text not null default 'General',
  deleted_at timestamptz default null,
  deleted_by text default null,
  posted_at timestamptz default now()
);

-- Safe Migrations for existing databases
alter table properties add column if not exists has_food_facility boolean not null default false;
alter table complaints add column if not exists deleted_at timestamptz default null;
alter table complaints add column if not exists deleted_by text default null;
alter table notices add column if not exists deleted_at timestamptz default null;
alter table notices add column if not exists deleted_by text default null;
alter table mess_menu add column if not exists snacks text default '';
alter table mess_menu add column if not exists food_charges int default 0;
alter table mess_menu add column if not exists mess_config jsonb;

-- 7. Push Subscriptions
create table if not exists push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  endpoint text unique not null,
  keys jsonb,
  native_token text,
  platform text default 'web',
  role text default 'user',
  label text default 'Resident Phone',
  created_at timestamptz default now()
);

-- Enable Row Level Security + Grant Table Access to anon & authenticated
grant usage on schema public to anon, authenticated;
grant all on all tables in schema public to anon, authenticated;
grant all on all sequences in schema public to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant all on sequences to anon, authenticated;

alter table properties enable row level security;
alter table app_users enable row level security;
alter table tenants enable row level security;
alter table complaints enable row level security;
alter table documents enable row level security;
alter table notices enable row level security;
alter table push_subscriptions enable row level security;
alter table mess_menu enable row level security;
alter table leave_requests enable row level security;

create policy "Public read/write properties" on properties for all using (true) with check (true);
create policy "Public read/write app_users" on app_users for all using (true) with check (true);
create policy "Public read/write tenants" on tenants for all using (true) with check (true);
create policy "Public read/write complaints" on complaints for all using (true) with check (true);
create policy "Public read/write documents" on documents for all using (true) with check (true);
create policy "Public read/write notices" on notices for all using (true) with check (true);
create policy "Public read/write push_subscriptions" on push_subscriptions for all using (true) with check (true);
create policy "Public read/write mess_menu" on mess_menu for all using (true) with check (true);
create policy "Public read/write leave_requests" on leave_requests for all using (true) with check (true);

-- Enable Realtime
alter publication supabase_realtime add table properties;
alter publication supabase_realtime add table app_users;
alter publication supabase_realtime add table tenants;
alter publication supabase_realtime add table complaints;
alter publication supabase_realtime add table documents;
alter publication supabase_realtime add table notices;
alter publication supabase_realtime add table mess_menu;
alter publication supabase_realtime add table leave_requests;

-- Create Storage Bucket for ID Documents (Aadhaar / College ID)
insert into storage.buckets (id, name, public)
values ('documents', 'documents', true)
on conflict (id) do nothing;

create policy "Public read/upload documents bucket" on storage.objects
for all using (bucket_id = 'documents') with check (bucket_id = 'documents');

-- Seed Default Property
insert into properties (id, property_name, house_type, water_source, water_timing, upi_or_payment_note, house_rules, has_food_facility)
values (
  'default-property',
  'Shanti Niwas & Hostel',
  'Hostel + Flats (Mixed)',
  'Shared Borewell + Overhead Tank',
  'Subah 7:00 AM & Shaam 6:30 PM',
  'owner@upi',
  'Main gate raat 10:30 PM band hoga • Safai rakhein',
  true
) on conflict (id) do update set has_food_facility = excluded.has_food_facility;

-- Seed 3 Role Accounts (Developer, Admin/Owner, Resident)
insert into app_users (id, name, email, phone, password, role, property_id, room)
values
  ('u-dev', 'Keshav Patel (Developer)', 'patelkeshav876@gmail.com', '9999900000', 'dev1234', 'developer', null, 'HQ'),
  ('u-admin', 'Ramesh Owner', 'owner@jalgriha.in', '9876500001', 'owner1234', 'admin', 'default-property', 'Owner'),
  ('u-user', 'Rohan Verma', 'rohan@jalgriha.in', '9123456789', 'user1234', 'user', 'default-property', 'Hostel 201 - Bed A')
on conflict (id) do update set email = excluded.email, role = excluded.role;

-- Seed Tenants
insert into tenants (id, property_id, name, phone, room, type, monthly_rent, due_day, rent_due_date, electricity_due_date, electricity_amount, prev_meter_reading, curr_meter_reading, meter_rate, payment_status, id_verified)
values
  ('t-101', 'default-property', 'Aarav Sharma', '+91 9876543210', 'Flat 101 (2BHK)', 'Family Rent', 14000, 5, '2026-12-05', '2026-12-02', 1260, 1420, 1560, 9, 'Pending', true),
  ('t-201A', 'default-property', 'Rohan Verma', '+91 9123456789', 'Hostel 201 - Bed A', 'Student Hostel', 6500, 1, '2026-12-01', '2026-12-01', 0, 0, 0, 0, 'Paid', true),
  ('t-201B', 'default-property', 'Priya Patel', '+91 9988776655', 'Hostel 201 - Bed B', 'Student Hostel', 6500, 1, '2026-12-01', '2026-12-01', 0, 0, 0, 0, 'Pending', false)
on conflict (id) do nothing;

-- Seed Complaints
insert into complaints (id, property_id, tenant_name, room, category, priority, description, status, owner_note)
values
  ('c-1', 'default-property', 'Rohan Verma', 'Hostel 201 - Bed A', 'Paani / Bathroom', 'Urgent', 'Geyser garam nahi ho raha aur bathroom ka tap leak kar raha hai.', 'In Progress', 'Plumber aaj shaam 4:30 PM aayega.'),
  ('c-2', 'default-property', 'Priya Patel', 'Hostel 201 - Bed B', 'Wi-Fi / Internet', 'Normal', '2nd floor corner room me Wi-Fi signal slow aa raha hai.', 'Open', '')
on conflict (id) do nothing;

-- Seed Documents
insert into documents (id, property_id, tenant_name, doc_type, filename, status)
values
  ('doc-1', 'default-property', 'Aarav Sharma', 'Aadhaar Card', 'aarav_aadhaar.pdf', 'Verified'),
  ('doc-2', 'default-property', 'Rohan Verma', 'College ID & Police Verification', 'rohan_id_police.pdf', 'Verified'),
  ('doc-3', 'default-property', 'Priya Patel', 'Aadhaar Card', 'priya_id_card.jpg', 'Pending Review')
on conflict (id) do nothing;

-- Seed Notices
insert into notices (id, property_id, title, message, priority)
values
  ('not-1', 'default-property', 'Kal Paani ki Tanki Safai Hogi', 'Kal subah 10:00 AM se 1:00 PM tak tanki saaf hogi. Kripya pehle paani bhar lein.', 'Important'),
  ('not-2', 'default-property', 'Hostel Main Gate Timing', 'Raat 10:30 PM ke baad main gate band rahega. Late aane par owner ko pehle batayein.', 'General')
on conflict (id) do nothing;

-- Run this in Supabase Dashboard > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) <= 100),
  email text not null check (char_length(email) <= 160),
  phone text check (char_length(phone) <= 30),
  service text not null,
  message text not null check (char_length(message) <= 2000),
  status text not null default 'New' check (status in ('New','Pending','Completed')),
  created_at timestamptz not null default now()
);

alter table public.inquiries enable row level security;

-- Anyone may submit an enquiry, but anonymous visitors cannot read/update/delete.
drop policy if exists "Public can submit enquiries" on public.inquiries;
create policy "Public can submit enquiries"
on public.inquiries for insert to anon, authenticated
with check (true);

-- Only this admin email can view, update and delete submissions.
drop policy if exists "Admin can view enquiries" on public.inquiries;
create policy "Admin can view enquiries"
on public.inquiries for select to authenticated
using ((auth.jwt() ->> 'email') = 'webtechnoglobal@gmail.com');

drop policy if exists "Admin can update enquiries" on public.inquiries;
create policy "Admin can update enquiries"
on public.inquiries for update to authenticated
using ((auth.jwt() ->> 'email') = 'webtechnoglobal@gmail.com')
with check ((auth.jwt() ->> 'email') = 'webtechnoglobal@gmail.com');

drop policy if exists "Admin can delete enquiries" on public.inquiries;
create policy "Admin can delete enquiries"
on public.inquiries for delete to authenticated
using ((auth.jwt() ->> 'email') = 'webtechnoglobal@gmail.com');

create index if not exists inquiries_created_at_idx on public.inquiries (created_at desc);

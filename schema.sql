-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Pages Table
create table public.pages (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users not null,
  title text not null default 'Untitled',
  client_name text,
  status text check (status in ('draft', 'sent')) default 'draft',
  slug text unique not null,
  theme_config jsonb default '{"accentColor": "#000", "font": "sans"}'::jsonb,
  password_hash text,
  expires_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Blocks Table
create table public.blocks (
  id uuid default uuid_generate_v4() primary key,
  page_id uuid references public.pages on delete cascade not null,
  type text not null,
  content jsonb default '{}'::jsonb,
  position integer not null default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Row Level Security (RLS)
alter table public.pages enable row level security;
alter table public.blocks enable row level security;

-- Policies for Pages

-- Agency owners can do everything on their own pages
create policy "Users can operate on their own pages"
  on public.pages
  for all
  using (auth.uid() = user_id);

-- Public read access for 'sent' pages (via slug logic, usually handled by checking interactions, but for basic RLS we allows reading if status is sent?
-- Actually, for simplicity MVP, let's allow public read if we know the UUID/Slug? 
-- Better: "Anyone can select pages" if they have the ID/Slug, but we filter fields?
-- For now, let's keep it strict: Owners only for now.
-- We will use a "service role" or "public client" approach for the viewer if needed, 
-- Or simpler: modify RLS to allow SELECT if status = 'sent'.
create policy "Public can view sent pages"
  on public.pages
  for select
  using (status = 'sent');


-- Policies for Blocks
create policy "Users can operate on blocks of their pages"
  on public.blocks
  for all
  using (
    exists (
      select 1 from public.pages
      where public.pages.id = public.blocks.page_id
      and public.pages.user_id = auth.uid()
    )
  );

create policy "Public can view blocks of sent pages"
  on public.blocks
  for select
  using (
    exists (
      select 1 from public.pages
      where public.pages.id = public.blocks.page_id
      and public.pages.status = 'sent'
    )
  );

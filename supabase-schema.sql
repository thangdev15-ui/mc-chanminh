create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(), name text not null, phone text not null, email text,
  event_type text not null, event_date date, guests text, city text, venue text, language text, note text,
  status text not null default 'new', created_at timestamptz not null default now()
);
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(), video_id text not null, google_sub text not null,
  name text not null, email text, avatar_url text, rating int not null check (rating between 1 and 5),
  content text not null, company text, status text not null default 'pending', created_at timestamptz not null default now()
);
create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(), title text not null, description text, r2_key text not null,
  public_url text not null, thumbnail_url text, status text not null default 'published', created_at timestamptz not null default now()
);
alter table public.leads enable row level security;
alter table public.reviews enable row level security;
alter table public.videos enable row level security;
create policy "public can read approved reviews" on public.reviews for select using (status = 'approved');
create policy "public can read published videos" on public.videos for select using (status = 'published');

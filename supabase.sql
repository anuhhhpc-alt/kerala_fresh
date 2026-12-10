-- Run this whole file once in Supabase: SQL Editor -> New query -> Run

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  name text, phone text, area text, upi_id text,
  created_at timestamptz default now()
);

create table products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references profiles(id) on delete cascade,
  name text not null,
  category text not null,
  price numeric not null,
  unit text default 'kg',
  quantity numeric not null,
  area text not null,
  image_url text not null,
  status text default 'active',          -- active | sold
  created_at timestamptz default now(),
  expires_at timestamptz not null
);

create table messages (
  id bigint generated always as identity primary key,
  product_id uuid references products(id) on delete cascade,
  sender_id uuid references profiles(id) on delete cascade,
  receiver_id uuid references profiles(id) on delete cascade,
  body text not null,
  created_at timestamptz default now()
);

alter table profiles enable row level security;
alter table products enable row level security;
alter table messages enable row level security;

create policy "view profiles" on profiles for select to authenticated using (true);
create policy "add own profile" on profiles for insert to authenticated with check (auth.uid() = id);
create policy "edit own profile" on profiles for update to authenticated using (auth.uid() = id);

create policy "view products" on products for select to authenticated using (true);
create policy "add own product" on products for insert to authenticated with check (auth.uid() = seller_id);
create policy "edit own product" on products for update to authenticated using (auth.uid() = seller_id);
create policy "delete own product" on products for delete to authenticated using (auth.uid() = seller_id);

create policy "read own messages" on messages for select to authenticated
  using (auth.uid() = sender_id or auth.uid() = receiver_id);
create policy "send messages" on messages for insert to authenticated
  with check (auth.uid() = sender_id);

-- live chat
alter publication supabase_realtime add table messages;

-- photo storage
insert into storage.buckets (id, name, public) values ('product-photos', 'product-photos', true);
create policy "upload own photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'product-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "delete own photos" on storage.objects for delete to authenticated
  using (bucket_id = 'product-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "view photos" on storage.objects for select using (bucket_id = 'product-photos');

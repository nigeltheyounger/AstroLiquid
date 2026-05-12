create extension if not exists "uuid-ossp";

create type order_status as enum ('pending', 'confirmed', 'delivered', 'cancelled');

create table vendors (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade unique,
  name text not null,
  phone text not null unique,
  email text,
  location text not null,
  description text,
  is_active boolean default true,
  created_at timestamptz default now()
);

create table bottle_prices (
  id uuid primary key default uuid_generate_v4(),
  vendor_id uuid references vendors(id) on delete cascade,
  size_label text not null,
  size_litres numeric not null,
  price_ksh numeric not null check (price_ksh > 0),
  is_available boolean default true,
  updated_at timestamptz default now(),
  unique (vendor_id, size_label)
);

create table students (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade unique,
  name text not null,
  phone text not null unique,
  room_number text not null,
  created_at timestamptz default now()
);

create table orders (
  id uuid primary key default uuid_generate_v4(),
  student_id uuid references students(id),
  vendor_id uuid references vendors(id),
  bottle_price_id uuid references bottle_prices(id),
  size_label text not null,
  size_litres numeric not null,
  price_ksh numeric not null,
  quantity integer not null default 1 check (quantity > 0),
  total_ksh numeric generated always as (price_ksh * quantity) stored,
  status order_status default 'pending',
  delivery_notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index on orders (vendor_id, created_at desc);
create index on orders (student_id, created_at desc);
create index on bottle_prices (vendor_id);

alter table vendors enable row level security;
alter table bottle_prices enable row level security;
alter table students enable row level security;
alter table orders enable row level security;

create policy "Vendor reads own row" on vendors for select using (auth.uid() = user_id);
create policy "Vendor inserts own row" on vendors for insert with check (auth.uid() = user_id);
create policy "Vendor updates own row" on vendors for update using (auth.uid() = user_id);
create policy "Public read active vendors" on vendors for select using (is_active = true);

create policy "Vendor manages own prices" on bottle_prices for all
  using (vendor_id in (select id from vendors where user_id = auth.uid()));
create policy "Public read prices" on bottle_prices for select using (true);

create policy "Student reads own row" on students for select using (auth.uid() = user_id);
create policy "Student inserts own row" on students for insert with check (auth.uid() = user_id);
create policy "Student updates own row" on students for update using (auth.uid() = user_id);
create policy "Vendor reads students via orders" on students for select
  using (id in (select student_id from orders where vendor_id in (select id from vendors where user_id = auth.uid())));

create policy "Student reads own orders" on orders for select
  using (student_id in (select id from students where user_id = auth.uid()));
create policy "Student places order" on orders for insert
  with check (student_id in (select id from students where user_id = auth.uid()));
create policy "Vendor reads their orders" on orders for select
  using (vendor_id in (select id from vendors where user_id = auth.uid()));
create policy "Vendor updates order status" on orders for update
  using (vendor_id in (select id from vendors where user_id = auth.uid()));

alter publication supabase_realtime add table orders;

create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger orders_updated_at
  before update on orders
  for each row execute function update_updated_at();

create trigger bottle_prices_updated_at
  before update on bottle_prices
  for each row execute function update_updated_at();

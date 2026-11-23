create extension if not exists pgcrypto;
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema public to authenticated;

create table if not exists private.menu_catalog (
  product_id text primary key,
  name text not null,
  price integer not null check (price >= 0),
  active boolean not null default true
);

insert into private.menu_catalog (product_id, name, price) values
  ('sj-tacos-poulet', 'Tacos poulet', 2500),
  ('sj-tacos-viande', 'Tacos viande', 3000),
  ('sj-tacos-mixte', 'Tacos mixte', 3500),
  ('sj-tacos-maxi', 'Tacos maxi', 4500),
  ('sj-burger-classique', 'Burger classique', 2000),
  ('sj-cheeseburger', 'Cheeseburger', 2500),
  ('sj-burger-poulet-croustillant', 'Burger poulet croustillant', 3000),
  ('sj-double-burger', 'Double burger', 4000),
  ('sj-chawarma-poulet', 'Chawarma poulet', 2000),
  ('sj-chawarma-viande', 'Chawarma viande', 2500),
  ('sj-chawarma-mixte', 'Chawarma mixte', 3000),
  ('sj-chawarma-maxi', 'Chawarma maxi', 3500),
  ('sj-pates-bolognaise', 'Pâtes bolognaise', 3000),
  ('sj-pates-carbonara', 'Pâtes carbonara', 3500),
  ('sj-pates-poulet-creme', 'Pâtes poulet à la crème', 3500),
  ('sj-frites', 'Portion de frites', 1000),
  ('sj-supplement-fromage', 'Supplément fromage', 500),
  ('sj-menu-tacos', 'Menu tacos poulet + boisson', 4000),
  ('sj-menu-burger', 'Menu cheeseburger + frites', 3500),
  ('sj-menu-duo', 'Menu duo chawarma', 7000)
on conflict (product_id) do update
set name = excluded.name,
    price = excluded.price,
    active = true;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
revoke all on table public.admin_users from public, anon, authenticated;

create or replace function public.is_smartjuice_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_smartjuice_admin() from public, anon;
grant execute on function public.is_smartjuice_admin() to authenticated;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  tracking_code text not null unique
    check (tracking_code ~ '^SJ-[A-F0-9]{12}$'),
  owner_uid uuid not null references auth.users(id) on delete cascade,
  client_name text not null check (char_length(btrim(client_name)) between 1 and 80),
  client_whatsapp text not null check (client_whatsapp ~ '^[0-9+() -]{6,30}$'),
  items jsonb not null
    check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) between 1 and 20),
  total integer not null default 0 check (total between 0 and 5000000),
  status text not null default 'new'
    check (status in ('new', 'preparing', 'ready', 'out', 'completed')),
  transport_mode text check (transport_mode in ('yango', 'self')),
  transport_label text,
  receipt_path text,
  created_at timestamptz not null default now(),
  check (
    (transport_mode is null and transport_label is null)
    or (transport_mode = 'yango' and transport_label = 'Yango en route')
    or (transport_mode = 'self' and transport_label = 'Client vient en personne')
  )
);

create index if not exists orders_owner_uid_created_at_idx
  on public.orders (owner_uid, created_at desc);
create index if not exists orders_status_created_at_idx
  on public.orders (status, created_at desc);

create or replace function private.validate_smartjuice_order()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  item jsonb;
  catalog_item record;
  calculated_total integer := 0;
  quantity integer;
begin
  if jsonb_typeof(new.items) <> 'array'
    or jsonb_array_length(new.items) < 1
    or jsonb_array_length(new.items) > 20 then
    raise exception 'La commande doit contenir entre 1 et 20 articles.';
  end if;

  for item in select value from jsonb_array_elements(new.items)
  loop
    if jsonb_typeof(item) <> 'object'
      or not (item ?& array['id', 'name', 'price', 'qty'])
      or item - array['id', 'name', 'price', 'qty'] <> '{}'::jsonb
      or jsonb_typeof(item->'id') <> 'string'
      or jsonb_typeof(item->'name') <> 'string'
      or jsonb_typeof(item->'price') <> 'number'
      or jsonb_typeof(item->'qty') <> 'number'
      or item->>'qty' !~ '^[1-9][0-9]{0,2}$'
      or item->>'price' !~ '^[0-9]+$' then
      raise exception 'Un article de la commande est invalide.';
    end if;

    select product_id, name, price
      into catalog_item
      from private.menu_catalog
      where product_id = item->>'id'
        and active;

    if not found then
      raise exception 'Le produit ne figure pas au menu.';
    end if;

    if item->>'name' <> catalog_item.name
      or (item->>'price')::integer <> catalog_item.price then
      raise exception 'Le prix ou le produit ne correspond pas au menu.';
    end if;

    quantity := (item->>'qty')::integer;
    calculated_total := calculated_total + catalog_item.price * quantity;
    if calculated_total > 5000000 then
      raise exception 'Le total de la commande est trop élevé.';
    end if;
  end loop;

  new.total := calculated_total;
  new.status := 'new';
  new.transport_mode := null;
  new.transport_label := null;
  new.created_at := now();
  return new;
end;
$$;

revoke all on function private.validate_smartjuice_order() from public, anon, authenticated;

drop trigger if exists validate_smartjuice_order_before_insert on public.orders;
create trigger validate_smartjuice_order_before_insert
before insert on public.orders
for each row execute function private.validate_smartjuice_order();

create or replace function private.enforce_smartjuice_status_transition()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status is distinct from old.status
    and not (
      (old.status = 'new' and new.status = 'preparing')
      or (old.status = 'preparing' and new.status = 'ready')
      or (old.status = 'ready' and new.status = 'out')
      or (old.status = 'out' and new.status = 'completed')
    ) then
    raise exception 'Transition de statut de commande invalide.';
  end if;
  return new;
end;
$$;

revoke all on function private.enforce_smartjuice_status_transition() from public, anon, authenticated;

drop trigger if exists enforce_smartjuice_status_transition_before_update on public.orders;
create trigger enforce_smartjuice_status_transition_before_update
before update of status on public.orders
for each row execute function private.enforce_smartjuice_status_transition();

create or replace function public.set_smartjuice_order_transport(
  order_id uuid,
  chosen_mode text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or chosen_mode is null or chosen_mode not in ('yango', 'self') then
    raise exception 'Choix de transport invalide.';
  end if;

  update public.orders
  set transport_mode = chosen_mode,
      transport_label = case
        when chosen_mode = 'yango' then 'Yango en route'
        else 'Client vient en personne'
      end,
      status = 'out'
  where id = order_id
    and owner_uid = auth.uid()
    and status = 'ready'
    and transport_mode is null;

  if not found then
    raise exception 'Commande introuvable ou choix de transport déjà enregistré.';
  end if;
end;
$$;

revoke all on function public.set_smartjuice_order_transport(uuid, text) from public, anon;
grant execute on function public.set_smartjuice_order_transport(uuid, text) to authenticated;

alter table public.orders enable row level security;
revoke all on table public.orders from public, anon, authenticated;
grant select on table public.orders to authenticated;
grant insert (tracking_code, owner_uid, client_name, client_whatsapp, items)
  on table public.orders to authenticated;
grant update (status) on table public.orders to authenticated;

drop policy if exists "Customers and admins read permitted orders" on public.orders;
create policy "Customers and admins read permitted orders"
  on public.orders for select to authenticated
  using (owner_uid = (select auth.uid()) or (select public.is_smartjuice_admin()));

drop policy if exists "Customers create their own orders" on public.orders;
create policy "Customers create their own orders"
  on public.orders for insert to authenticated
  with check (owner_uid = (select auth.uid()) and status = 'new');

drop policy if exists "Only admins update order status" on public.orders;
create policy "Only admins update order status"
  on public.orders for update to authenticated
  using ((select public.is_smartjuice_admin()))
  with check ((select public.is_smartjuice_admin()));

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'orders'
  ) then
    alter publication supabase_realtime add table public.orders;
  end if;
end;
$$;

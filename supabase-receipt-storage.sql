begin;

alter table public.orders
  add column if not exists receipt_path text;

grant update (receipt_path) on table public.orders to authenticated;

create or replace function private.guard_smartjuice_order_updates()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select public.is_smartjuice_admin()) then
    if new.receipt_path is distinct from old.receipt_path then
      raise exception 'Seul le client peut modifier le reçu associé à sa commande.';
    end if;
    return new;
  end if;

  if new.id is distinct from old.id
    or new.tracking_code is distinct from old.tracking_code
    or new.owner_uid is distinct from old.owner_uid
    or new.client_name is distinct from old.client_name
    or new.client_whatsapp is distinct from old.client_whatsapp
    or new.items is distinct from old.items
    or new.total is distinct from old.total
    or new.created_at is distinct from old.created_at then
    raise exception 'Les informations de commande ne peuvent pas être modifiées.';
  end if;

  if new.receipt_path is distinct from old.receipt_path then
    if new.status is distinct from old.status
      or new.transport_mode is distinct from old.transport_mode
      or new.transport_label is distinct from old.transport_label
      or (
        new.receipt_path is not null
        and new.receipt_path !~ (
          '^' || old.owner_uid::text || '/' || old.id::text || '/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
        )
      ) then
      raise exception 'Le chemin du reçu est invalide.';
    end if;
  elsif not (
    old.status = 'ready'
    and old.transport_mode is null
    and old.transport_label is null
    and new.status = 'out'
    and new.transport_mode in ('yango', 'self')
    and new.transport_label = case
      when new.transport_mode = 'yango' then 'Yango en route'
      else 'Client vient en personne'
    end
    and new.receipt_path is not distinct from old.receipt_path
  ) then
    raise exception 'Modification de commande non autorisée.';
  end if;

  return new;
end;
$$;

revoke all on function private.guard_smartjuice_order_updates() from public, anon, authenticated;

drop trigger if exists guard_smartjuice_order_updates_before_update on public.orders;
create trigger guard_smartjuice_order_updates_before_update
before update on public.orders
for each row execute function private.guard_smartjuice_order_updates();

drop policy if exists "Customers update receipt on their active orders" on public.orders;
create policy "Customers update receipt on their active orders"
  on public.orders for update to authenticated
  using (owner_uid = (select auth.uid()) and status <> 'completed')
  with check (owner_uid = (select auth.uid()) and status <> 'completed');

grant delete on table public.orders to authenticated;

drop policy if exists "Customers remove their unprocessed orders" on public.orders;
create policy "Customers remove their unprocessed orders"
  on public.orders for delete to authenticated
  using (owner_uid = (select auth.uid()) and status = 'new');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'smartjuice-receipts',
  'smartjuice-receipts',
  false,
  8388608,
  array['image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Customers upload receipts for their own active orders" on storage.objects;
create policy "Customers upload receipts for their own active orders"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'smartjuice-receipts'
    and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/[0-9a-f-]{36}$'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and exists (
      select 1
      from public.orders o
      where o.id::text = (storage.foldername(name))[2]
        and o.owner_uid = (select auth.uid())
        and o.status <> 'completed'
    )
  );

drop policy if exists "Admins read receipts for active orders" on storage.objects;
create policy "Admins read receipts for active orders"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'smartjuice-receipts'
    and (select public.is_smartjuice_admin())
    and exists (
      select 1
      from public.orders o
      where o.id::text = (storage.foldername(name))[2]
        and o.owner_uid::text = (storage.foldername(name))[1]
        and o.receipt_path = name
        and o.status <> 'completed'
    )
  );

drop policy if exists "Customers remove old receipts from their active orders" on storage.objects;
create policy "Customers remove old receipts from their active orders"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'smartjuice-receipts'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and exists (
      select 1
      from public.orders o
      where o.id::text = (storage.foldername(name))[2]
        and o.owner_uid = (select auth.uid())
        and o.status <> 'completed'
    )
  );

commit;

-- Estante como painel: status de acompanhamento e coleções privadas.

create type public.shelf_status as enum
  ('interesse', 'quero_participar', 'inscrito', 'em_preparacao', 'concluido', 'nao_participar');

alter table public.shelf_entries add column status public.shelf_status;

update public.shelf_entries set status = case stage
  when 'radar' then 'interesse'
  when 'andamento' then 'em_preparacao'
  else 'concluido'
end::public.shelf_status;

-- "status" é o que a pessoa escolhe. "stage" continua decidindo o que é troféu público,
-- e os dois são mantidos coerentes aqui, qualquer que seja o lado alterado.
create function public.sync_shelf_status() returns trigger
language plpgsql set search_path = '' as $$
begin
  if (tg_op = 'INSERT' and new.status is null)
     or (tg_op = 'UPDATE' and new.status is not distinct from old.status
         and new.stage is distinct from old.stage) then
    new.status := case new.stage
      when 'radar' then 'interesse'
      when 'andamento' then 'em_preparacao'
      else 'concluido'
    end;
    -- Troféu sem resultado continua barrado pela regra da tabela.
    if new.stage = 'conquistas' then return new; end if;
  end if;

  new.stage := case
    when new.status in ('inscrito', 'em_preparacao') then 'andamento'
    when new.status = 'concluido' and new.result is not null and new.year is not null
      then 'conquistas'
    when new.status = 'concluido' then 'andamento'
    else 'radar'
  end;
  return new;
end $$;

create trigger shelf_status_sync before insert or update on public.shelf_entries
  for each row execute function public.sync_shelf_status();

alter table public.shelf_entries alter column status set not null;
grant update (status) on public.shelf_entries to authenticated;

-- Coleções
alter table public.shelf_entries add unique (id, user_id);

create table public.shelf_collections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 60),
  created_at timestamptz not null default now(),
  unique (id, user_id)
);
create unique index shelf_collections_name_idx
  on public.shelf_collections (user_id, lower(trim(name)));

-- As chaves compostas garantem que coleção e item sejam da mesma pessoa.
create table public.collection_entries (
  collection_id uuid not null,
  entry_id uuid not null,
  user_id uuid not null,
  primary key (collection_id, entry_id),
  foreign key (collection_id, user_id)
    references public.shelf_collections (id, user_id) on delete cascade,
  foreign key (entry_id, user_id)
    references public.shelf_entries (id, user_id) on delete cascade
);
create index collection_entries_entry_idx on public.collection_entries (entry_id);
create index collection_entries_owner_idx on public.collection_entries (user_id);

create function public.limit_collections() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('shelf_collections' || new.user_id::text, 0));
  if (select count(*) from public.shelf_collections where user_id = new.user_id) >= 30 then
    raise exception 'limite_de_colecoes' using errcode = 'check_violation';
  end if;
  return new;
end $$;
revoke execute on function public.limit_collections() from public, anon, authenticated;

create trigger shelf_collections_limit before insert on public.shelf_collections
  for each row execute function public.limit_collections();

alter table public.shelf_collections enable row level security;
alter table public.collection_entries enable row level security;
revoke all on public.shelf_collections, public.collection_entries from anon, authenticated;

grant select, delete on public.shelf_collections to authenticated;
grant insert (user_id, name) on public.shelf_collections to authenticated;
grant update (name) on public.shelf_collections to authenticated;
grant select, insert, delete on public.collection_entries to authenticated;

create policy own on public.shelf_collections for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy own on public.collection_entries for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy needs_age on public.shelf_collections as restrictive for insert to authenticated
  with check (public.has_age());
create policy needs_age on public.collection_entries as restrictive for insert to authenticated
  with check (public.has_age());

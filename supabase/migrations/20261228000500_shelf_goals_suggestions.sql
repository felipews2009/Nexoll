-- Limite de envio por usuário. O bloqueio evita que envios simultâneos furem a contagem.
create function public.enforce_rate_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  max_rows integer := tg_argv[0]::integer;
  window_size interval := tg_argv[1]::interval;
  owner_column text := tg_argv[2];
  owner uuid := (to_jsonb(new) ->> owner_column)::uuid;
  recent integer;
begin
  perform pg_advisory_xact_lock(hashtextextended(tg_table_name || owner::text, 0));
  execute format('select count(*) from public.%I where %I = $1 and created_at > now() - $2',
                 tg_table_name, owner_column)
    into recent using owner, window_size;
  if recent >= max_rows then
    raise exception 'limite_de_envio' using errcode = 'check_violation';
  end if;
  new.created_at := now();
  return new;
end $$;

create table public.shelf_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  -- restrict: apagar uma oportunidade não pode apagar troféus; despublique.
  opportunity_id uuid not null references public.opportunities (id) on delete restrict,
  edition_id uuid,
  stage public.shelf_stage not null default 'radar',
  result text check (length(result) <= 60),
  year smallint check (year between 1990 and 2100),
  certificate_url text check (certificate_url ~* '^https?://' and length(certificate_url) <= 500),
  created_at timestamptz not null default now(),
  unique nulls not distinct (user_id, opportunity_id, edition_id),
  foreign key (edition_id, opportunity_id)
    references public.opportunity_editions (id, opportunity_id) on delete restrict,
  check (stage <> 'conquistas' or (result is not null and year is not null))
);
create index shelf_owner_idx on public.shelf_entries (user_id, stage, created_at desc);
create index shelf_opportunity_idx on public.shelf_entries (opportunity_id);

create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (length(trim(title)) between 1 and 180),
  completed boolean not null default false,
  created_at timestamptz not null default now()
);
create index goals_owner_idx on public.goals (user_id, created_at);

create table public.suggestions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (length(trim(title)) between 3 and 160),
  official_url text not null check (official_url ~* '^https?://' and length(official_url) <= 500),
  category public.category not null,
  areas public.area[] not null check (cardinality(areas) > 0),
  deadline date,
  description text not null check (length(trim(description)) between 15 and 5000),
  status public.suggestion_status not null default 'pendente',
  created_at timestamptz not null default now()
);
create index suggestions_status_idx on public.suggestions (status, created_at);
create trigger suggestions_limit before insert on public.suggestions
  for each row execute function public.enforce_rate_limit('5', '1 day', 'user_id');

create table public.opportunities (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 80),
  title text not null check (length(trim(title)) between 3 and 160),
  acronym text not null default '' check (length(acronym) <= 20),
  organizer text not null check (length(trim(organizer)) between 2 and 160),
  category public.category not null,
  summary text not null check (length(summary) <= 200),
  description text not null default '' check (length(description) <= 10000),
  -- Obrigatória: nada entra no catálogo sem fonte oficial.
  official_url text not null check (official_url ~* '^https?://[^/\s]+\.[^/\s]+'),
  tags text[] not null default '{}',
  search_text text not null default '',
  search_vector tsvector not null default ''::tsvector,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.opportunity_areas (
  opportunity_id uuid not null references public.opportunities (id) on delete cascade,
  area public.area not null,
  primary key (opportunity_id, area)
);

create table public.opportunity_editions (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid not null references public.opportunities (id) on delete cascade,
  year smallint not null check (year between 2000 and 2100),
  cycle smallint not null default 1 check (cycle between 1 and 12),
  edital_url text check (edital_url ~* '^https?://'),
  modality public.modality not null default 'a_confirmar',
  scope public.scope not null default 'nacional',
  states text[] not null default '{}' check (
    states <@ array['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA',
                    'PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO']
  ),
  levels public.level_code[] not null default '{}',
  age_min smallint check (age_min between 0 and 120),
  age_max smallint check (age_max between 0 and 120),
  school_type public.school_type not null default 'a_confirmar',
  enrolled_by public.enrolled_by not null default 'a_confirmar',
  requirements text[] not null default '{}',
  fee_type public.fee_type not null default 'a_confirmar',
  fee_amount numeric(10, 2) check (fee_amount >= 0),
  registration_opens_at date,
  registration_deadline date,
  exam_start date,
  exam_end date,
  results_date date,
  continuous_enrollment boolean not null default false,
  source_url text check (source_url ~* '^https?://'),
  verified_at date,
  verified_by uuid references auth.users (id) on delete set null,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  unique (opportunity_id, year, cycle),
  unique (id, opportunity_id),
  check (age_min is null or age_max is null or age_min <= age_max),
  check (registration_opens_at is null or registration_deadline is null
         or registration_opens_at <= registration_deadline),
  check (exam_start is null or exam_end is null or exam_start <= exam_end),
  check (not published or source_url is not null)
);
create index editions_latest_idx
  on public.opportunity_editions (opportunity_id, year desc, cycle desc) where published;

create table public.edition_stages (
  id uuid primary key default gen_random_uuid(),
  edition_id uuid not null references public.opportunity_editions (id) on delete cascade,
  position smallint not null check (position > 0),
  name text not null check (length(trim(name)) between 1 and 120),
  description text not null default '',
  starts_on date,
  ends_on date,
  modality public.modality not null default 'a_confirmar',
  unique (edition_id, position),
  check (starts_on is null or ends_on is null or starts_on <= ends_on)
);

create table public.edition_prizes (
  id uuid primary key default gen_random_uuid(),
  edition_id uuid not null references public.opportunity_editions (id) on delete cascade,
  position smallint not null check (position > 0),
  title text not null check (length(trim(title)) between 1 and 160),
  description text not null default '',
  kind public.prize_kind not null default 'outro',
  unique (edition_id, position)
);

create function public.normalize_text(value text) returns text
language sql stable set search_path = '' as $$
  select lower(extensions.unaccent('extensions.unaccent'::regdictionary, coalesce(value, '')))
$$;

create function public.index_opportunity() returns trigger
language plpgsql set search_path = '' as $$
declare tags_text text := array_to_string(new.tags, ' ');
begin
  new.search_text := public.normalize_text(
    concat_ws(' ', new.title, new.acronym, new.organizer, tags_text));
  new.search_vector :=
    setweight(to_tsvector('pg_catalog.portuguese',
      public.normalize_text(concat_ws(' ', new.title, new.acronym))), 'A') ||
    setweight(to_tsvector('pg_catalog.portuguese',
      public.normalize_text(concat_ws(' ', new.organizer, tags_text))), 'B') ||
    setweight(to_tsvector('pg_catalog.portuguese',
      public.normalize_text(new.description)), 'C');
  new.updated_at := now();
  return new;
end $$;

create trigger opportunities_index before insert or update on public.opportunities
  for each row execute function public.index_opportunity();
create index opportunities_search_idx on public.opportunities using gin (search_vector);
create index opportunities_trgm_idx on public.opportunities
  using gin (search_text extensions.gin_trgm_ops);

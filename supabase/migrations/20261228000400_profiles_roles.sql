create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,40}$'),
  display_name text not null default 'Estudante'
    check (length(trim(display_name)) between 1 and 80),
  school text not null default '' check (length(school) <= 120),
  state text not null default '' check (length(state) <= 2),
  grade text not null default '' check (length(grade) <= 80),
  bio text not null default '' check (length(bio) <= 300),
  interests text[] not null default '{}' check (cardinality(interests) <= 10),
  -- Nulo = não informada, tratada como a faixa mais restrita.
  age_range public.age_range check (age_range <> 'ate_12'),
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  -- Até 16 anos (inclusive) o perfil é sempre privado.
  constraint public_profile_needs_age
    check (not is_public or coalesce(age_range in ('17', '18_mais'), false))
);

create table public.user_roles (
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.app_role not null,
  primary key (user_id, role)
);

create function public.has_role(wanted public.app_role) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.user_roles r
                 where r.user_id = auth.uid() and r.role = wanted)
$$;

create function public.is_admin() returns boolean
language sql stable set search_path = '' as $$ select public.has_role('admin') $$;

create function public.is_staff() returns boolean
language sql stable set search_path = '' as $$
  select public.has_role('admin') or public.has_role('moderator')
$$;

-- Quem pode publicar, comentar, reagir e ter perfil público.
create function public.can_participate() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select p.age_range in ('17', '18_mais')
                   from public.profiles p where p.id = auth.uid()), false)
$$;

create function public.my_profile() returns public.profiles
language sql stable security definer set search_path = '' as $$
  select p from public.profiles p where p.id = auth.uid()
$$;

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  informed text := new.raw_user_meta_data ->> 'age_range';
begin
  if informed = 'ate_12' then
    raise exception 'idade_minima' using errcode = 'check_violation';
  end if;
  insert into public.profiles (id, username, display_name, age_range)
  values (
    new.id,
    'aluno_' || left(replace(new.id::text, '-', ''), 16),
    coalesce(left(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), 80), 'Estudante'),
    case when informed in ('de_13_a_15', '16', '17', '18_mais')
         then informed::public.age_range end
  );
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.guard_profile() returns trigger
language plpgsql set search_path = '' as $$
begin
  -- A faixa etária só pode ser informada uma vez ou reduzida pelo próprio usuário.
  if current_user = 'authenticated' and old.age_range is not null
     and (new.age_range is null or new.age_range > old.age_range) then
    raise exception 'faixa_etaria_bloqueada' using errcode = 'check_violation';
  end if;
  if not coalesce(new.age_range in ('17', '18_mais'), false)
     and new.age_range is distinct from old.age_range then
    new.is_public := false;
  end if;
  return new;
end $$;

create trigger profiles_guard before update on public.profiles
  for each row execute function public.guard_profile();

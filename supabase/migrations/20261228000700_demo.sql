-- Perfis fictícios, separados das contas reais. Não podem ser seguidos nem parabenizados.
create table public.demo_students (
  username text primary key check (username ~ '^demo_[a-z0-9_]{1,35}$'),
  display_name text not null,
  school text not null,
  state text not null,
  grade text not null,
  bio text not null,
  interests text[] not null default '{}'
);
create table public.demo_awards (
  id uuid primary key default gen_random_uuid(),
  username text not null references public.demo_students (username) on delete cascade,
  title text not null,
  result text not null,
  year smallint not null
);
create index demo_awards_username_idx on public.demo_awards (username);

-- O prefixo demo_ é reservado.
alter table public.profiles add constraint username_not_demo check (username not like 'demo\_%');

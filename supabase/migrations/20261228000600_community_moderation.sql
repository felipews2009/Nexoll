create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles (id) on delete cascade,
  type public.post_type not null,
  opportunity_id uuid references public.opportunities (id) on delete set null,
  title text not null check (length(trim(title)) between 3 and 140),
  body text not null check (length(trim(body)) between 1 and 2000),
  status public.content_status not null default 'pendente',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index posts_feed_idx on public.posts (status, type, created_at desc, id);
create index posts_author_idx on public.posts (author_id, created_at desc);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (length(trim(body)) between 1 and 1000),
  status public.content_status not null default 'pendente',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index comments_post_idx on public.comments (post_id, status, created_at);

create table public.post_reactions (
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table public.achievement_applause (
  entry_id uuid not null references public.shelf_entries (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (entry_id, user_id)
);

create table public.follows (
  follower_id uuid not null references public.profiles (id) on delete cascade,
  followed_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, followed_id),
  check (follower_id <> followed_id)
);
create index follows_followed_idx on public.follows (followed_id);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  post_id uuid references public.posts (id) on delete cascade,
  comment_id uuid references public.comments (id) on delete cascade,
  profile_id uuid references public.profiles (id) on delete cascade,
  reason text not null check (length(trim(reason)) between 3 and 500),
  status public.report_status not null default 'aberta',
  created_at timestamptz not null default now(),
  check (num_nonnulls(post_id, comment_id, profile_id) = 1)
);
create index reports_queue_idx on public.reports (status, created_at);

create table public.moderation_log (
  id uuid primary key default gen_random_uuid(),
  moderator_id uuid references public.profiles (id) on delete set null,
  subject_id uuid not null references public.profiles (id) on delete cascade,
  post_id uuid references public.posts (id) on delete set null,
  comment_id uuid references public.comments (id) on delete set null,
  action public.content_status not null,
  reason text not null check (length(trim(reason)) between 3 and 500),
  appeal_text text check (length(appeal_text) <= 1000),
  appealed_at timestamptz,
  created_at timestamptz not null default now()
);

create trigger posts_limit before insert on public.posts
  for each row execute function public.enforce_rate_limit('5', '1 day', 'author_id');
create trigger comments_limit before insert on public.comments
  for each row execute function public.enforce_rate_limit('20', '1 hour', 'author_id');
create trigger reports_limit before insert on public.reports
  for each row execute function public.enforce_rate_limit('10', '1 day', 'reporter_id');

-- Texto editado pelo autor volta para a fila de moderação.
create function public.requeue_edited_content() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  if current_user = 'authenticated' and not public.is_staff() then
    new.status := 'pendente';
  end if;
  return new;
end $$;
create trigger posts_requeue before update on public.posts
  for each row execute function public.requeue_edited_content();
create trigger comments_requeue before update on public.comments
  for each row execute function public.requeue_edited_content();

-- Único caminho para o autor contestar uma remoção.
create function public.appeal_moderation(log_id uuid, message text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.moderation_log
     set appeal_text = left(trim(message), 1000), appealed_at = now()
   where id = log_id and subject_id = auth.uid() and appealed_at is null
     and length(trim(message)) >= 3;
  if not found then
    raise exception 'recurso_indisponivel' using errcode = 'check_violation';
  end if;
end $$;

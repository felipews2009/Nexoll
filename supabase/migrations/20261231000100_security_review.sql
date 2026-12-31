-- 1. A moderação só vale para o texto que foi lido: se o autor mudou depois, a decisão é recusada.
drop function public.moderate_content(text, uuid, public.content_status, text);
create function public.moderate_content(
  p_kind text, p_id uuid, p_action public.content_status, p_reason text, p_seen timestamptz
) returns void
language plpgsql security invoker set search_path = '' as $$
declare
  author uuid;
begin
  if not public.is_staff() then
    raise exception 'sem_permissao' using errcode = 'insufficient_privilege';
  end if;
  if p_kind = 'post' then
    update public.posts set status = p_action
     where id = p_id and updated_at = p_seen returning author_id into author;
  elsif p_kind = 'comment' then
    update public.comments set status = p_action
     where id = p_id and updated_at = p_seen returning author_id into author;
  end if;
  if author is null then
    raise exception 'conteudo_alterado' using errcode = 'check_violation';
  end if;
  insert into public.moderation_log (moderator_id, subject_id, post_id, comment_id, action, reason)
  values (auth.uid(), author,
          case when p_kind = 'post' then p_id end,
          case when p_kind = 'comment' then p_id end,
          p_action, trim(p_reason));
end $$;
revoke execute on function public.moderate_content(text, uuid, public.content_status, text, timestamptz)
  from public;
grant execute on function public.moderate_content(text, uuid, public.content_status, text, timestamptz)
  to authenticated;

-- 2. Conteúdo denunciado ou já moderado não é apagado pelo autor: sai do ar e fica para a moderação.
-- Excluir a conta continua apagando tudo.
create function public.keep_as_evidence(p_kind text, p_id uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if p_kind = 'post' then
    if not exists (select 1 from public.posts where id = p_id and author_id = auth.uid())
       or not (
         exists (select 1 from public.reports r where r.post_id = p_id)
         or exists (select 1 from public.moderation_log l where l.post_id = p_id)
         or exists (select 1 from public.comments c
                    where c.post_id = p_id
                      and (exists (select 1 from public.reports r where r.comment_id = c.id)
                           or exists (select 1 from public.moderation_log l where l.comment_id = c.id)))
       ) then
      return false;
    end if;
    update public.posts set status = 'oculto' where id = p_id;
  else
    if not exists (select 1 from public.comments where id = p_id and author_id = auth.uid())
       or not (exists (select 1 from public.reports r where r.comment_id = p_id)
               or exists (select 1 from public.moderation_log l where l.comment_id = p_id)) then
      return false;
    end if;
    update public.comments set status = 'oculto' where id = p_id;
  end if;
  return true;
end $$;
revoke execute on function public.keep_as_evidence(text, uuid) from public;
grant execute on function public.keep_as_evidence(text, uuid) to authenticated;

create function public.retain_evidence() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  -- Só o pedido direto do autor passa aqui como 'authenticated'; cascatas rodam como o dono.
  if current_user = 'authenticated' and not public.is_staff()
     and public.keep_as_evidence(tg_argv[0], old.id) then
    return null;
  end if;
  return old;
end $$;
create trigger posts_retain before delete on public.posts
  for each row execute function public.retain_evidence('post');
create trigger comments_retain before delete on public.comments
  for each row execute function public.retain_evidence('comment');

-- 3. O limite conta os envios feitos, mesmo que a linha tenha sido apagada depois.
create table public.rate_events (
  owner_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null,
  created_at timestamptz not null default now()
);
create index rate_events_idx on public.rate_events (owner_id, kind, created_at);
alter table public.rate_events enable row level security;
revoke all on public.rate_events from anon, authenticated;

create or replace function public.enforce_rate_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  max_rows integer := tg_argv[0]::integer;
  window_size interval := tg_argv[1]::interval;
  owner uuid := (to_jsonb(new) ->> tg_argv[2])::uuid;
  recent integer;
begin
  perform pg_advisory_xact_lock(hashtextextended(tg_table_name || owner::text, 0));
  delete from public.rate_events
   where owner_id = owner and kind = tg_table_name and created_at <= now() - window_size;
  select count(*) into recent from public.rate_events
   where owner_id = owner and kind = tg_table_name;
  if recent >= max_rows then
    raise exception 'limite_de_envio' using errcode = 'check_violation';
  end if;
  insert into public.rate_events (owner_id, kind) values (owner, tg_table_name);
  new.created_at := now();
  return new;
end $$;

-- 4. Sem a faixa de idade informada (conta criada pelo Google), nada é gravado.
create function public.has_age() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and age_range is not null)
$$;
revoke execute on function public.has_age() from public;
grant execute on function public.has_age() to authenticated;

create policy needs_age on public.goals as restrictive for insert to authenticated
  with check (public.has_age());
create policy needs_age on public.shelf_entries as restrictive for insert to authenticated
  with check (public.has_age());
create policy needs_age on public.suggestions as restrictive for insert to authenticated
  with check (public.has_age());
create policy needs_age on public.reports as restrictive for insert to authenticated
  with check (public.has_age());
create policy needs_age on public.follows as restrictive for insert to authenticated
  with check (public.has_age());
create policy needs_age on public.post_reactions as restrictive for insert to authenticated
  with check (public.has_age());
create policy needs_age on public.achievement_applause as restrictive for insert to authenticated
  with check (public.has_age());

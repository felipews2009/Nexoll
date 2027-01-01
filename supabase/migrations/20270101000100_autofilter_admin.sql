-- Filtro automático: texto sem sinais de problema é publicado na hora; o resto espera a moderação.
-- Fica no banco para valer também para quem chama a API direto.

create table public.moderation_terms (
  pattern text primary key,
  reason text not null
);
alter table public.moderation_terms enable row level security;
revoke all on public.moderation_terms from anon, authenticated;

-- Expressões regulares sobre o texto em minúsculas e sem acentos.
insert into public.moderation_terms (pattern, reason) values
  ('\m(porra|caralho|merda|bosta|puta|putaria|fdp|pqp|vsf|vtnc|arrombad[oa]|foder|foda-?se|fodid[oa]|cuzao|babaca|otari[oa]|idiota|imbecil|retardad[oa]|mongoloide|vagabund[oa]|desgracad[oa])s?\M', 'ofensa ou palavrão'),
  ('\m(viado|viadinho|bicha|sapatao|traveco|crioulo|macaco|preto imundo)s?\M', 'possível discriminação'),
  ('\m(porno|pornografia|pornografic[oa]|sexo|sexual|nude|nudes|pelad[oa]|transar|transando|punheta|siririca|buceta|piroca|rola|gozar|gostos[oa]|onlyfans|hentai)s?\M|(\+ ?18)', 'conteúdo adulto'),
  ('\m(vou|vamos|quero) (te |o |a )?(matar|esfaquear|espancar|agredir|bater em)\M|\m(te mato|se mata|vai morrer|massacre|atirar em|estupr[a-z]*|suicid[a-z]*|me matar|automutila[a-z]*)\M', 'violência ou risco'),
  ('\m(maconha|cocaina|crack|lsd|ecstasy|cigarro eletronico|vape)\M', 'drogas'),
  ('\m(vendo|compro|venda de) (o |um )?(gabarito|prova|redacao|vaga|certificado)|\m(gabarito vazado|ganhe dinheiro|renda extra|dinheiro facil|tigrinho|aposta|apostas|cassino|pix)\M', 'venda, golpe ou propaganda'),
  ('(https?://|www\.)|\m[a-z0-9-]+\.(com|net|org|br|me|ly|gg|io|xyz)\M', 'link'),
  ('[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}', 'e-mail'),
  ('(^|[^0-9])((\(\d{2}\)|\d{2}) ?9?\d{4}[ .-]?\d{4}|9\d{4}[ .-]?\d{4}|\d{3}\.\d{3}\.\d{3}-?\d{2}|\d{8,})($|[^0-9])', 'telefone ou documento'),
  ('(^|\s)@[a-z0-9_.]{3,}|\m(instagram|insta|whats|whatsapp|wpp|zap|zapzap|telegram|discord|tiktok|snapchat)\M|\m(chama|me chame|manda) (no |na )?(pv|privado|dm|direct)\M', 'contato fora do site'),
  -- "kkkk" é risada, por isso o k fica de fora.
  ('([a-jl-z])\1{4,}|(\S{2,5})\2{3,}|[bcdfghjlmnpqrstvwxz]{6,}|\S{35,}', 'texto sem sentido');

-- Devolve o motivo para segurar o texto, ou nulo se pode publicar.
create function public.content_issue(p_text text) returns text
language plpgsql stable security definer set search_path = '' as $$
declare
  plain text := public.normalize_text(p_text);
  found_reason text;
begin
  if length(regexp_replace(plain, '[^a-z]', '', 'g')) < 2 then
    return 'texto sem sentido';
  end if;
  select t.reason into found_reason from public.moderation_terms t
   where plain ~ t.pattern order by t.reason limit 1;
  return found_reason;
end $$;
revoke execute on function public.content_issue(text) from public;
grant execute on function public.content_issue(text) to authenticated;

alter table public.posts add column held_reason text;
alter table public.comments add column held_reason text;

create function public.has_history(p_kind text, p_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  -- Só responde sobre o conteúdo de quem pergunta.
  select (exists (select 1 from public.posts p
                  where p_kind = 'posts' and p.id = p_id and p.author_id = auth.uid())
          or exists (select 1 from public.comments c
                     where p_kind = 'comments' and c.id = p_id and c.author_id = auth.uid()))
     and (exists (select 1 from public.reports r
                  where r.post_id = p_id or r.comment_id = p_id)
          or exists (select 1 from public.moderation_log l
                     where l.post_id = p_id or l.comment_id = p_id))
$$;
revoke execute on function public.has_history(text, uuid) from public;
grant execute on function public.has_history(text, uuid) to authenticated;

create function public.screen_content() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare
  issue text;
begin
  if tg_op = 'UPDATE' then
    new.updated_at := now();
  end if;
  if current_user <> 'authenticated' then
    return new;
  end if;
  if public.is_staff() then
    if tg_op = 'INSERT' or new.status <> 'pendente' then
      new.status := case when tg_op = 'INSERT' then 'publicado' else new.status end;
      new.held_reason := null;
    end if;
    return new;
  end if;
  issue := public.content_issue(to_jsonb(new) ->> 'body');
  if issue is null and to_jsonb(new) ->> 'title' is not null then
    issue := public.content_issue(to_jsonb(new) ->> 'title');
  end if;
  new.held_reason := issue;
  new.status := 'publicado';
  -- Quem estava fora do ar, na fila ou já denunciado não volta sozinho com uma edição.
  if issue is not null
     or (tg_op = 'UPDATE'
         and (old.status <> 'publicado' or public.has_history(tg_table_name::text, old.id))) then
    new.status := 'pendente';
  end if;
  return new;
end $$;

drop trigger posts_requeue on public.posts;
drop trigger comments_requeue on public.comments;
drop function public.requeue_edited_content();
create trigger posts_screen before insert or update on public.posts
  for each row execute function public.screen_content();
create trigger comments_screen before insert or update on public.comments
  for each row execute function public.screen_content();

-- Rede de segurança: duas pessoas denunciando devolvem o conteúdo para a fila.
create function public.hold_reported() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  -- Denúncias anteriores a uma decisão da moderação já foram julgadas.
  judged timestamptz := coalesce((
    select max(l.created_at) from public.moderation_log l
     where l.post_id = new.post_id or l.comment_id = new.comment_id), '-infinity');
begin
  if new.post_id is not null and (
       select count(distinct reporter_id) from public.reports
        where post_id = new.post_id and status = 'aberta' and created_at > judged) >= 2 then
    update public.posts set status = 'pendente', held_reason = 'denúncias'
     where id = new.post_id and status = 'publicado';
  elsif new.comment_id is not null and (
       select count(distinct reporter_id) from public.reports
        where comment_id = new.comment_id and status = 'aberta' and created_at > judged) >= 2 then
    update public.comments set status = 'pendente', held_reason = 'denúncias'
     where id = new.comment_id and status = 'publicado';
  end if;
  return null;
end $$;
create trigger reports_hold after insert on public.reports
  for each row execute function public.hold_reported();

-- Suspensão: a pessoa continua lendo, mas não publica, comenta nem reage.
create table public.suspensions (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  reason text not null check (length(trim(reason)) between 3 and 500),
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.suspensions enable row level security;
revoke all on public.suspensions from anon, authenticated;

create or replace function public.can_participate() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select p.age_range in ('17', '18_mais')
                   from public.profiles p where p.id = auth.uid()), false)
     and not exists (select 1 from public.suspensions s where s.user_id = auth.uid())
$$;

-- Administração de pessoas. Sem e-mail: a equipe não precisa dele para moderar.
create function public.admin_list_users(p_query text default '', p_page integer default 1)
returns table (
  id uuid, username text, display_name text, age_range public.age_range,
  created_at timestamptz, role text, suspended_reason text, total_count bigint
)
language plpgsql stable security definer set search_path = '' as $$
#variable_conflict use_column
begin
  if not public.is_admin() then
    raise exception 'sem_permissao' using errcode = 'insufficient_privilege';
  end if;
  return query
    select p.id, p.username, p.display_name, p.age_range, p.created_at,
           case when exists (select 1 from public.user_roles r
                             where r.user_id = p.id and r.role = 'admin') then 'admin'
                when exists (select 1 from public.user_roles r
                             where r.user_id = p.id and r.role = 'moderator') then 'moderator'
                else '' end,
           s.reason, count(*) over ()
      from public.profiles p
      left join public.suspensions s on s.user_id = p.id
     where coalesce(trim(p_query), '') = ''
        or position(public.normalize_text(trim(p_query))
                    in public.normalize_text(p.username || ' ' || p.display_name)) > 0
     order by p.created_at desc, p.id
     limit 20 offset (greatest(coalesce(p_page, 1), 1) - 1) * 20;
end $$;

-- Dá ou tira o papel de moderação. O papel de admin só muda por SQL.
create function public.admin_set_moderator(p_user uuid, p_on boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'sem_permissao' using errcode = 'insufficient_privilege';
  end if;
  if p_on then
    insert into public.user_roles (user_id, role) values (p_user, 'moderator')
    on conflict do nothing;
  else
    delete from public.user_roles where user_id = p_user and role = 'moderator';
  end if;
end $$;

create function public.admin_set_suspension(p_user uuid, p_on boolean, p_reason text)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'sem_permissao' using errcode = 'insufficient_privilege';
  end if;
  if not p_on then
    delete from public.suspensions where user_id = p_user;
    return;
  end if;
  if exists (select 1 from public.user_roles where user_id = p_user and role = 'admin') then
    raise exception 'admin_protegido' using errcode = 'check_violation';
  end if;
  insert into public.suspensions (user_id, reason, created_by)
  values (p_user, trim(p_reason), auth.uid())
  on conflict (user_id) do update set reason = excluded.reason;
end $$;

revoke execute on function public.admin_list_users(text, integer),
  public.admin_set_moderator(uuid, boolean),
  public.admin_set_suspension(uuid, boolean, text) from public;
grant execute on function public.admin_list_users(text, integer),
  public.admin_set_moderator(uuid, boolean),
  public.admin_set_suspension(uuid, boolean, text) to authenticated;

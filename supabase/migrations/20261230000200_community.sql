-- Total de reações por publicação, sem revelar quem reagiu.
create function public.post_reaction_counts(p_posts uuid[])
returns table (post_id uuid, total bigint)
language sql stable security definer set search_path = '' as $$
  select r.post_id, count(*)
  from public.post_reactions r
  join public.posts p on p.id = r.post_id
  where r.post_id = any (p_posts) and p.status = 'publicado'
  group by r.post_id
$$;
revoke execute on function public.post_reaction_counts(uuid[]) from public;
grant execute on function public.post_reaction_counts(uuid[]) to anon, authenticated;

-- Decide e registra na mesma transação. Roda com o RLS de quem chama.
create function public.moderate_content(
  p_kind text, p_id uuid, p_action public.content_status, p_reason text
) returns void
language plpgsql security invoker set search_path = '' as $$
declare
  author uuid;
begin
  if not public.is_staff() then
    raise exception 'sem_permissao' using errcode = 'insufficient_privilege';
  end if;
  if p_kind = 'post' then
    update public.posts set status = p_action where id = p_id returning author_id into author;
  elsif p_kind = 'comment' then
    update public.comments set status = p_action where id = p_id returning author_id into author;
  end if;
  if author is null then
    raise exception 'conteudo_inexistente' using errcode = 'check_violation';
  end if;
  insert into public.moderation_log (moderator_id, subject_id, post_id, comment_id, action, reason)
  values (auth.uid(), author,
          case when p_kind = 'post' then p_id end,
          case when p_kind = 'comment' then p_id end,
          p_action, trim(p_reason));
end $$;
revoke execute on function public.moderate_content(text, uuid, public.content_status, text)
  from public;
grant execute on function public.moderate_content(text, uuid, public.content_status, text)
  to authenticated;

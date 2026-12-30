-- Total de aplausos sem revelar quem aplaudiu. Só conta conquistas de perfil público ou próprias.
create function public.applause_counts(p_entries uuid[])
returns table (entry_id uuid, total bigint)
language sql stable security definer set search_path = '' as $$
  select s.id, count(a.user_id)
  from public.shelf_entries s
  join public.profiles p on p.id = s.user_id
  left join public.achievement_applause a on a.entry_id = s.id
  where s.id = any (p_entries) and s.stage = 'conquistas'
    and (p.is_public or s.user_id = auth.uid())
  group by s.id
$$;
revoke execute on function public.applause_counts(uuid[]) from public;
grant execute on function public.applause_counts(uuid[]) to anon, authenticated;

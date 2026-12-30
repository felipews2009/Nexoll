-- Exclusão da própria conta. Apaga o usuário e, em cascata, perfil, estante,
-- metas, sugestões, publicações, comentários, reações, aplausos, seguidores e denúncias.
-- Não recebe parâmetros: só é possível excluir a si mesmo.
create function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'nao_autenticado' using errcode = 'insufficient_privilege';
  end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

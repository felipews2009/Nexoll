-- Concede o PRIMEIRO administrador. Rode no SQL Editor do seu projeto Supabase,
-- depois de criar a conta e confirmar o e-mail. Troque o endereço abaixo apenas no editor:
-- não salve o seu e-mail neste arquivo.
insert into public.user_roles (user_id, role)
select id, 'admin' from auth.users
where email = 'seu-email@exemplo.com' and email_confirmed_at is not null
on conflict do nothing
returning user_id;
-- Se nenhuma linha voltar, o e-mail está errado ou ainda não foi confirmado.

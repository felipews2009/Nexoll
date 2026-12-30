-- Somente perfis fictícios, sempre exibidos como "Demonstração".
-- O catálogo não tem dados de exemplo: oportunidades entram apenas verificadas (etapa 8).
insert into public.demo_students (username, display_name, school, state, grade, bio, interests)
values
  ('demo_marina', 'Marina (perfil fictício)', 'Escola de exemplo', 'SP', '2º ano do Ensino Médio',
   'Perfil de demonstração: gosta de astronomia e matemática.', '{Matemática,Astronomia}'),
  ('demo_caio', 'Caio (perfil fictício)', 'Escola de exemplo', 'PE', '3º ano do Ensino Médio',
   'Perfil de demonstração: gosta de programação.', '{Programação}')
on conflict (username) do nothing;

insert into public.demo_awards (username, title, result, year)
select v.username, v.title, v.result, v.year
from (values
  ('demo_marina', 'Olimpíada de exemplo', 'Medalha de Prata', 2026),
  ('demo_caio', 'Maratona de exemplo', 'Participante', 2026)
) as v (username, title, result, year)
where not exists (select 1 from public.demo_awards a
                  where a.username = v.username and a.title = v.title);

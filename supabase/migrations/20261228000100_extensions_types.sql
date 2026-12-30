create schema if not exists extensions;
create extension if not exists unaccent with schema extensions;
create extension if not exists pg_trgm with schema extensions;

-- Os valores de categoria, área e escolaridade espelham src/domain/taxonomy.ts (há teste).
create type public.category as enum (
  'Olimpíadas Científicas', 'Vestibulares', 'Escolas/Bolsas',
  'Intercâmbio/Programas', 'Cursos/IC', 'Competições'
);
create type public.area as enum (
  'Exatas', 'Humanas', 'Biológicas', 'Linguagens', 'Tecnologia', 'Multidisciplinar'
);
create type public.level_code as enum (
  'fundamental_1', 'fundamental_2', 'medio_1', 'medio_2', 'medio_3',
  'tecnico', 'pre_vestibular', 'superior'
);

create type public.modality as enum ('online', 'presencial', 'hibrida', 'a_confirmar');
create type public.scope as enum ('nacional', 'regional', 'estadual', 'municipal', 'internacional');
create type public.school_type as enum ('publica', 'privada', 'qualquer', 'a_confirmar');
create type public.enrolled_by as enum ('estudante', 'escola', 'ambos', 'a_confirmar');
create type public.fee_type as enum ('gratuita', 'paga', 'paga_com_isencao', 'a_confirmar');
create type public.prize_kind as enum (
  'medalha', 'bolsa', 'vaga', 'dinheiro', 'certificado', 'intercambio', 'outro'
);
create type public.catalog_status as enum ('aberto', 'em_breve', 'a_confirmar', 'encerrado');

create type public.age_range as enum ('ate_12', 'de_13_a_15', '16', '17', '18_mais');
create type public.app_role as enum ('admin', 'moderator', 'user');
create type public.shelf_stage as enum ('radar', 'andamento', 'conquistas');
create type public.suggestion_status as enum ('pendente', 'aprovada', 'rejeitada');
create type public.post_type as enum ('conquista', 'dica', 'pergunta');
create type public.content_status as enum ('pendente', 'publicado', 'oculto');
create type public.report_status as enum ('aberta', 'resolvida', 'descartada');

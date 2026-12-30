create function public.today_sp(at_time timestamptz default now()) returns date
language sql stable set search_path = '' as $$
  select (at_time at time zone 'America/Sao_Paulo')::date
$$;

-- Única definição de status do produto. A ordem das regras importa.
create function public.opportunity_status(
  continuous boolean, deadline date, opens date, today date
) returns public.catalog_status
language sql immutable set search_path = '' as $$
  select case
    when continuous then 'aberto'
    when deadline is null then 'a_confirmar'
    when deadline < today then 'encerrado'
    when opens > today then 'em_breve'
    when opens <= today then 'aberto'
    else 'a_confirmar'
  end::public.catalog_status
$$;

create view public.catalog_view with (security_invoker = true) as
select
  o.id, o.slug, o.title, o.acronym, o.organizer, o.category, o.summary,
  o.official_url, o.tags, o.created_at,
  array(select a.area from public.opportunity_areas a
        where a.opportunity_id = o.id order by a.area) as areas,
  e.id as edition_id, e.year as edition_year, e.modality, e.scope,
  coalesce(e.states, '{}') as states,
  coalesce(e.levels, '{}') as levels,
  coalesce(e.fee_type, 'a_confirmar') as fee_type,
  e.fee_amount, e.registration_opens_at, e.registration_deadline, e.exam_start,
  e.verified_at,
  public.opportunity_status(
    coalesce(e.continuous_enrollment, false),
    e.registration_deadline, e.registration_opens_at, public.today_sp()
  ) as status,
  case when e.registration_deadline >= public.today_sp()
       then e.registration_deadline - public.today_sp() end as days_left
from public.opportunities o
left join lateral (
  select ed.id, ed.year, ed.modality, ed.scope, ed.states, ed.levels, ed.fee_type,
         ed.fee_amount, ed.registration_opens_at, ed.registration_deadline,
         ed.exam_start, ed.verified_at, ed.continuous_enrollment
  from public.opportunity_editions ed
  where ed.opportunity_id = o.id and ed.published
  order by ed.year desc, ed.cycle desc
  limit 1
) e on true
where o.published;

-- OU dentro de cada grupo de filtro, E entre os grupos. Lista nula ou vazia não filtra.
create function public.search_catalog(
  p_query text default null,
  p_categories public.category[] default null,
  p_areas public.area[] default null,
  p_levels public.level_code[] default null,
  p_states text[] default null,
  p_modalities public.modality[] default null,
  p_statuses public.catalog_status[] default null,
  p_fees public.fee_type[] default null,
  p_sort text default 'prazo',
  p_page integer default 1
) returns table (item public.catalog_view, total_count bigint)
language sql stable set search_path = '' as $$
  with term as (
    select nullif(trim(public.normalize_text(left(p_query, 100))), '') as q
  )
  select v, count(*) over ()
  from public.catalog_view v
  join public.opportunities o on o.id = v.id
  cross join term t
  where (t.q is null
         or o.search_vector operator(pg_catalog.@@)
            websearch_to_tsquery('pg_catalog.portuguese', t.q)
         or extensions.word_similarity(t.q, o.search_text) >= 0.45)
    and (coalesce(cardinality(p_categories), 0) = 0 or v.category = any (p_categories))
    and (coalesce(cardinality(p_areas), 0) = 0 or v.areas && p_areas)
    and (coalesce(cardinality(p_levels), 0) = 0 or v.levels && p_levels)
    and (coalesce(cardinality(p_states), 0) = 0
         or v.states && p_states
         or v.scope = 'nacional'
         or (v.scope = 'internacional' and cardinality(v.states) = 0)
         or (v.modality = 'online' and cardinality(v.states) = 0))
    and (coalesce(cardinality(p_modalities), 0) = 0 or v.modality = any (p_modalities))
    and (coalesce(cardinality(p_statuses), 0) = 0 or v.status = any (p_statuses))
    and (coalesce(cardinality(p_fees), 0) = 0 or v.fee_type = any (p_fees))
  order by
    case when p_sort = 'prazo' then
      case v.status when 'aberto' then 1 when 'em_breve' then 2
                    when 'a_confirmar' then 3 else 4 end
    end,
    case when p_sort = 'prazo' and v.status <> 'encerrado' then v.registration_deadline end asc,
    case when p_sort = 'prazo' and v.status = 'encerrado' then v.registration_deadline end desc,
    case when p_sort = 'recentes' then v.created_at end desc,
    public.normalize_text(v.title),
    v.id
  limit 12 offset (greatest(coalesce(p_page, 1), 1) - 1) * 12
$$;

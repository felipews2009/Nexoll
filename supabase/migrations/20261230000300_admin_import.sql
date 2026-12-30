-- Cria ou atualiza uma oportunidade e a sua edição numa transação só.
-- Roda com o RLS de quem chama: só admin consegue gravar.
create function public.admin_upsert_opportunity(p jsonb) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare
  target uuid;
  e jsonb := p -> 'edition';
begin
  insert into public.opportunities
    (slug, title, acronym, organizer, category, summary, description, official_url, tags, published)
  values (
    p ->> 'slug', p ->> 'title', coalesce(p ->> 'acronym', ''), p ->> 'organizer',
    (p ->> 'category')::public.category, p ->> 'summary', coalesce(p ->> 'description', ''),
    p ->> 'officialUrl',
    array(select jsonb_array_elements_text(coalesce(p -> 'tags', '[]'))),
    coalesce((p ->> 'published')::boolean, false))
  on conflict (slug) do update set
    title = excluded.title, acronym = excluded.acronym, organizer = excluded.organizer,
    category = excluded.category, summary = excluded.summary, description = excluded.description,
    official_url = excluded.official_url, tags = excluded.tags, published = excluded.published
  returning id into target;

  delete from public.opportunity_areas where opportunity_id = target;
  insert into public.opportunity_areas (opportunity_id, area)
  select target, value::public.area
  from jsonb_array_elements_text(p -> 'areas') as value;

  if e is null or jsonb_typeof(e) = 'null' then
    return target;
  end if;

  insert into public.opportunity_editions
    (opportunity_id, year, cycle, edital_url, modality, scope, states, levels, age_min, age_max,
     school_type, enrolled_by, requirements, fee_type, fee_amount, registration_opens_at,
     registration_deadline, exam_start, exam_end, results_date, continuous_enrollment,
     source_url, verified_at, published)
  values (
    target, (e ->> 'year')::smallint, 1, e ->> 'editalUrl',
    coalesce(e ->> 'modality', 'a_confirmar')::public.modality,
    coalesce(e ->> 'scope', 'nacional')::public.scope,
    array(select jsonb_array_elements_text(coalesce(e -> 'states', '[]'))),
    array(select value::public.level_code
          from jsonb_array_elements_text(coalesce(e -> 'levels', '[]')) as value),
    (e ->> 'ageMin')::smallint, (e ->> 'ageMax')::smallint,
    coalesce(e ->> 'schoolType', 'a_confirmar')::public.school_type,
    coalesce(e ->> 'enrolledBy', 'a_confirmar')::public.enrolled_by,
    array(select jsonb_array_elements_text(coalesce(e -> 'requirements', '[]'))),
    coalesce(e ->> 'feeType', 'a_confirmar')::public.fee_type,
    (e ->> 'feeAmount')::numeric, (e ->> 'opens')::date, (e ->> 'deadline')::date,
    (e ->> 'examStart')::date, (e ->> 'examEnd')::date, (e ->> 'results')::date,
    coalesce((e ->> 'continuous')::boolean, false),
    e ->> 'sourceUrl', (e ->> 'verifiedAt')::date,
    coalesce((p ->> 'published')::boolean, false))
  on conflict (opportunity_id, year, cycle) do update set
    edital_url = excluded.edital_url, modality = excluded.modality, scope = excluded.scope,
    states = excluded.states, levels = excluded.levels, age_min = excluded.age_min,
    age_max = excluded.age_max, school_type = excluded.school_type,
    enrolled_by = excluded.enrolled_by, requirements = excluded.requirements,
    fee_type = excluded.fee_type, fee_amount = excluded.fee_amount,
    registration_opens_at = excluded.registration_opens_at,
    registration_deadline = excluded.registration_deadline, exam_start = excluded.exam_start,
    exam_end = excluded.exam_end, results_date = excluded.results_date,
    continuous_enrollment = excluded.continuous_enrollment, source_url = excluded.source_url,
    verified_at = excluded.verified_at, published = excluded.published;
  return target;
end $$;

-- Tudo ou nada: uma linha recusada desfaz o lote inteiro.
create function public.admin_import(p jsonb) returns integer
language plpgsql security invoker set search_path = '' as $$
declare
  item jsonb;
  total integer := 0;
begin
  for item in select jsonb_array_elements(p) loop
    perform public.admin_upsert_opportunity(item);
    total := total + 1;
  end loop;
  return total;
end $$;

revoke execute on function public.admin_upsert_opportunity(jsonb) from public;
revoke execute on function public.admin_import(jsonb) from public;
grant execute on function public.admin_upsert_opportunity(jsonb) to authenticated;
grant execute on function public.admin_import(jsonb) to authenticated;

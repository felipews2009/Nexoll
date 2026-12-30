-- Ponto de partida: ninguém tem nada; abaixo, só o necessário.
revoke all on all tables in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;

do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

grant usage on schema public, extensions to anon, authenticated;
grant execute on function
  public.today_sp(timestamptz), public.opportunity_status(boolean, date, date, date),
  public.normalize_text(text),
  public.search_catalog(text, public.category[], public.area[], public.level_code[], text[],
    public.modality[], public.catalog_status[], public.fee_type[], text, integer)
  to anon, authenticated;
grant execute on function
  public.has_role(public.app_role), public.is_admin(), public.is_staff(),
  public.can_participate(), public.my_profile(), public.appeal_moderation(uuid, text)
  to authenticated;

-- Catálogo: leitura do publicado; escrita só de admin.
grant select on public.opportunities, public.opportunity_areas, public.edition_stages,
  public.edition_prizes, public.catalog_view to anon, authenticated;
grant select (id, opportunity_id, year, cycle, edital_url, modality, scope, states, levels,
  age_min, age_max, school_type, enrolled_by, requirements, fee_type, fee_amount,
  registration_opens_at, registration_deadline, exam_start, exam_end, results_date,
  continuous_enrollment, source_url, verified_at, published, created_at)
  on public.opportunity_editions to anon, authenticated;
grant insert, update, delete on public.opportunities, public.opportunity_areas,
  public.opportunity_editions, public.edition_stages, public.edition_prizes to authenticated;

create policy read_published on public.opportunities for select to anon, authenticated
  using (published);
create policy read_published on public.opportunity_areas for select to anon, authenticated
  using (exists (select 1 from public.opportunities o where o.id = opportunity_id and o.published));
create policy read_published on public.opportunity_editions for select to anon, authenticated
  using (published and exists
    (select 1 from public.opportunities o where o.id = opportunity_id and o.published));
create policy read_published on public.edition_stages for select to anon, authenticated
  using (exists (select 1 from public.opportunity_editions e where e.id = edition_id));
create policy read_published on public.edition_prizes for select to anon, authenticated
  using (exists (select 1 from public.opportunity_editions e where e.id = edition_id));

create policy admin_all on public.opportunities for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy admin_all on public.opportunity_areas for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy admin_all on public.opportunity_editions for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy admin_all on public.edition_stages for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy admin_all on public.edition_prizes for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Perfis: colunas públicas apenas; a faixa etária só sai por my_profile().
grant select (id, username, display_name, school, state, grade, bio, interests, is_public,
  created_at) on public.profiles to anon, authenticated;
grant update (username, display_name, school, state, grade, bio, interests, age_range, is_public)
  on public.profiles to authenticated;
create policy read_public on public.profiles for select to anon using (is_public);
create policy read_public_or_own on public.profiles for select to authenticated
  using (is_public or id = (select auth.uid()));
create policy update_own on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

grant select on public.user_roles to authenticated;
create policy read_own on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()));

-- Estante e metas
grant select on public.shelf_entries to anon, authenticated;
grant insert, delete on public.shelf_entries to authenticated;
grant update (stage, result, year, certificate_url) on public.shelf_entries to authenticated;
create policy read_public_awards on public.shelf_entries for select to anon, authenticated
  using (stage = 'conquistas' and exists
    (select 1 from public.profiles p where p.id = user_id and p.is_public));
create policy read_own on public.shelf_entries for select to authenticated
  using (user_id = (select auth.uid()));
create policy insert_own on public.shelf_entries for insert to authenticated
  with check (user_id = (select auth.uid()) and exists
    (select 1 from public.opportunities o where o.id = opportunity_id and o.published));
create policy update_own on public.shelf_entries for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy delete_own on public.shelf_entries for delete to authenticated
  using (user_id = (select auth.uid()));

grant select, insert, delete on public.goals to authenticated;
grant update (title, completed) on public.goals to authenticated;
create policy own on public.goals for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

grant select on public.suggestions to authenticated;
grant insert (user_id, title, official_url, category, areas, deadline, description)
  on public.suggestions to authenticated;
grant update (status) on public.suggestions to authenticated;
create policy read_own_or_admin on public.suggestions for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy insert_own on public.suggestions for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'pendente');
create policy admin_review on public.suggestions for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Comunidade
grant select on public.posts, public.comments to anon, authenticated;
grant insert (author_id, type, opportunity_id, title, body) on public.posts to authenticated;
grant insert (post_id, author_id, body) on public.comments to authenticated;
grant update (type, opportunity_id, title, body, status) on public.posts to authenticated;
grant update (body, status) on public.comments to authenticated;
grant delete on public.posts, public.comments to authenticated;

create policy read_published on public.posts for select to anon, authenticated
  using (status = 'publicado');
create policy read_own_or_staff on public.posts for select to authenticated
  using (author_id = (select auth.uid()) or (select public.is_staff()));
create policy insert_own on public.posts for insert to authenticated
  with check (author_id = (select auth.uid()) and (select public.can_participate()));
create policy update_own_or_staff on public.posts for update to authenticated
  using ((author_id = (select auth.uid()) and (select public.can_participate()))
         or (select public.is_staff()))
  with check (author_id = (select auth.uid()) or (select public.is_staff()));
create policy delete_own_or_staff on public.posts for delete to authenticated
  using (author_id = (select auth.uid()) or (select public.is_staff()));

create policy read_published on public.comments for select to anon, authenticated
  using (status = 'publicado' and exists (select 1 from public.posts p where p.id = post_id));
create policy read_own_or_staff on public.comments for select to authenticated
  using (author_id = (select auth.uid()) or (select public.is_staff()));
create policy insert_own on public.comments for insert to authenticated
  with check (author_id = (select auth.uid()) and (select public.can_participate())
    and exists (select 1 from public.posts p where p.id = post_id and p.status = 'publicado'));
create policy update_own_or_staff on public.comments for update to authenticated
  using ((author_id = (select auth.uid()) and (select public.can_participate()))
         or (select public.is_staff()))
  with check (author_id = (select auth.uid()) or (select public.is_staff()));
create policy delete_own_or_staff on public.comments for delete to authenticated
  using (author_id = (select auth.uid()) or (select public.is_staff()));

grant select, delete on public.post_reactions, public.achievement_applause to authenticated;
grant insert (post_id, user_id) on public.post_reactions to authenticated;
grant insert (entry_id, user_id) on public.achievement_applause to authenticated;
create policy read_own on public.post_reactions for select to authenticated
  using (user_id = (select auth.uid()));
create policy delete_own on public.post_reactions for delete to authenticated
  using (user_id = (select auth.uid()));
create policy insert_own on public.post_reactions for insert to authenticated
  with check (user_id = (select auth.uid()) and (select public.can_participate())
    and exists (select 1 from public.posts p where p.id = post_id and p.status = 'publicado'));
create policy read_own on public.achievement_applause for select to authenticated
  using (user_id = (select auth.uid()));
create policy delete_own on public.achievement_applause for delete to authenticated
  using (user_id = (select auth.uid()));
create policy insert_own on public.achievement_applause for insert to authenticated
  with check (user_id = (select auth.uid()) and (select public.can_participate())
    and exists (select 1 from public.shelf_entries s join public.profiles p on p.id = s.user_id
                where s.id = entry_id and s.stage = 'conquistas' and p.is_public));

grant select, delete on public.follows to authenticated;
grant insert (follower_id, followed_id) on public.follows to authenticated;
create policy read_own on public.follows for select to authenticated
  using (follower_id = (select auth.uid()));
create policy delete_own on public.follows for delete to authenticated
  using (follower_id = (select auth.uid()));
create policy insert_own on public.follows for insert to authenticated
  with check (follower_id = (select auth.uid()) and exists
    (select 1 from public.profiles p where p.id = followed_id and p.is_public));

-- Denúncias: qualquer conta pode denunciar, inclusive as restritas.
grant select on public.reports to authenticated;
grant insert (reporter_id, post_id, comment_id, profile_id, reason) on public.reports
  to authenticated;
grant update (status) on public.reports to authenticated;
create policy read_own_or_staff on public.reports for select to authenticated
  using (reporter_id = (select auth.uid()) or (select public.is_staff()));
create policy insert_own on public.reports for insert to authenticated
  with check (reporter_id = (select auth.uid()));
create policy staff_update on public.reports for update to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));

grant select on public.moderation_log to authenticated;
grant insert (moderator_id, subject_id, post_id, comment_id, action, reason)
  on public.moderation_log to authenticated;
create policy read_subject_or_staff on public.moderation_log for select to authenticated
  using (subject_id = (select auth.uid()) or (select public.is_staff()));
create policy staff_insert on public.moderation_log for insert to authenticated
  with check (moderator_id = (select auth.uid()) and (select public.is_staff()));

grant select on public.demo_students, public.demo_awards to anon, authenticated;
create policy read_all on public.demo_students for select to anon, authenticated using (true);
create policy read_all on public.demo_awards for select to anon, authenticated using (true);

-- Acompanhamento de prazos: preferências de lembrete, lembretes já vistos e histórico de datas.

create table public.reminder_settings (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  enabled boolean not null default true,
  seven boolean not null default true,
  three boolean not null default true,
  one boolean not null default true
);

-- A chave impede repetição: um aviso por oportunidade, prazo e antecedência.
create table public.reminder_reads (
  user_id uuid not null references public.profiles (id) on delete cascade,
  opportunity_id uuid not null references public.opportunities (id) on delete cascade,
  deadline date not null,
  days smallint not null check (days in (1, 3, 7)),
  created_at timestamptz not null default now(),
  primary key (user_id, opportunity_id, deadline, days)
);

alter table public.reminder_settings enable row level security;
alter table public.reminder_reads enable row level security;
revoke all on public.reminder_settings, public.reminder_reads from anon, authenticated;
grant select, insert, update on public.reminder_settings to authenticated;
grant select, insert on public.reminder_reads to authenticated;
create policy own on public.reminder_settings for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy own on public.reminder_reads for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Mudanças de datas de edições publicadas, registradas pelo próprio banco.
create table public.date_changes (
  id bigint generated always as identity primary key,
  opportunity_id uuid not null references public.opportunities (id) on delete cascade,
  field text not null check (field in ('abertura', 'prazo', 'prova')),
  old_date date,
  new_date date,
  changed_at timestamptz not null default now()
);
create index date_changes_idx on public.date_changes (opportunity_id, changed_at desc);

create function public.log_date_changes() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not (old.published and new.published) then return new; end if;
  insert into public.date_changes (opportunity_id, field, old_date, new_date)
  select new.opportunity_id, c.field, c.old_date, c.new_date
  from (values
    ('abertura', old.registration_opens_at, new.registration_opens_at),
    ('prazo', old.registration_deadline, new.registration_deadline),
    ('prova', old.exam_start, new.exam_start)
  ) as c (field, old_date, new_date)
  where c.old_date is distinct from c.new_date;
  return new;
end $$;
revoke execute on function public.log_date_changes() from public, anon, authenticated;

create trigger editions_date_changes after update on public.opportunity_editions
  for each row execute function public.log_date_changes();

alter table public.date_changes enable row level security;
revoke all on public.date_changes from anon, authenticated;
grant select on public.date_changes to authenticated;
create policy read_published on public.date_changes for select to authenticated
  using (exists (select 1 from public.opportunities o
                 where o.id = opportunity_id and o.published));

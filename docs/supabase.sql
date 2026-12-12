-- Recepten planner: gedeelde opslag in Supabase. Zie docs/SUPABASE.md.
-- Plak dit hele bestand in Supabase > SQL Editor > New query en klik Run.
-- Vervang eerst de e-mailadressen onderaan door die van het gezin.

-- Wie hoort bij het gezin. Alleen deze e-mailadressen mogen de planning lezen en aanpassen.
create table if not exists public.gezinsleden (
  email text primary key check (email = lower(email))
);

-- Alle gezinsgegevens in één rij (id 'gezin'). rev telt op bij elke wijziging.
create table if not exists public.planner (
  id text primary key,
  data jsonb not null,
  rev bigint not null default 1,
  bijgewerkt timestamptz not null default now(),
  door text
);

alter table public.gezinsleden enable row level security;
alter table public.planner enable row level security;

-- Is de ingelogde gebruiker een gezinslid?
create or replace function public.is_gezinslid() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.gezinsleden where email = lower(auth.jwt() ->> 'email')) $$;

-- Niet-ingelogde bezoekers mogen niets.
revoke all on public.gezinsleden, public.planner from anon;
revoke execute on function public.is_gezinslid() from anon, public;
grant execute on function public.is_gezinslid() to authenticated;
grant usage on schema public to authenticated;
grant select on public.gezinsleden to authenticated;
grant select, insert, update on public.planner to authenticated;

-- Een gezinslid ziet alleen zijn eigen regel in gezinsleden (om te controleren dat het lid is).
drop policy if exists "eigen regel" on public.gezinsleden;
create policy "eigen regel" on public.gezinsleden for select to authenticated
  using (email = lower(auth.jwt() ->> 'email'));

-- Alleen gezinsleden lezen en schrijven de planning. Niemand kan hem via de app verwijderen.
drop policy if exists "gezin leest" on public.planner;
drop policy if exists "gezin maakt" on public.planner;
drop policy if exists "gezin past aan" on public.planner;
create policy "gezin leest" on public.planner for select to authenticated using (public.is_gezinslid());
create policy "gezin maakt" on public.planner for insert to authenticated with check (public.is_gezinslid());
create policy "gezin past aan" on public.planner for update to authenticated
  using (public.is_gezinslid()) with check (public.is_gezinslid());

-- Gezinsleden. Vervang door de echte adressen (kleine letters). Later iemand toevoegen:
-- insert into public.gezinsleden values ('nieuw@voorbeeld.nl');
insert into public.gezinsleden (email) values
  ('bas@voorbeeld.nl'),
  ('inge@voorbeeld.nl')
on conflict do nothing;

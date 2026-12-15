-- Mampf: geteilte Daten für Freunde-Challenges (challenges/<uid>, progress/<uid>) und Fehlermeldungen (reports/<uid>).
-- Alle angemeldeten Nutzer dürfen Challenges und Fortschritt lesen (dort stehen nur Haken, nie Essen oder Gewicht).
-- Schreiben darf jeder nur sein eigenes Dokument (id = eigene Nutzer-ID).
create table if not exists public.shared (
  coll text not null check (coll in ('challenges', 'progress', 'reports')),
  id text not null,
  owner uuid not null default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (coll, id)
);

alter table public.shared enable row level security;

create policy "shared_read" on public.shared
  for select to authenticated
  using (coll <> 'reports' or owner = auth.uid());

create policy "shared_write_own" on public.shared
  for all to authenticated
  using (owner = auth.uid() and id = auth.uid()::text)
  with check (owner = auth.uid() and id = auth.uid()::text);

create index if not exists shared_joined on public.shared ((data ->> 'joined')) where coll = 'progress';
create index if not exists shared_code on public.shared ((data ->> 'code')) where coll = 'challenges';
create index if not exists shared_refby on public.shared ((data ->> 'refBy')) where coll = 'progress';

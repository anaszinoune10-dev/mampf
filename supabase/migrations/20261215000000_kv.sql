-- Mampf: Sicherung aller App-Daten pro Nutzer als Schlüssel/Wert (ein Eintrag je Tag, Profil usw.).
create table if not exists public.kv (
  user_id uuid not null references auth.users (id) on delete cascade,
  key text not null,
  value text not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

alter table public.kv enable row level security;

-- Jeder sieht und ändert nur seine eigenen Daten.
create policy "kv_own" on public.kv
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

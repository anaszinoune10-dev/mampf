-- Neue Supabase-Projekte vergeben keine automatischen Tabellenrechte mehr.
-- Angemeldete Nutzer dürfen zugreifen; welche Zeilen, regeln weiterhin die Row-Level-Security-Regeln.
grant select, insert, update, delete on public.kv to authenticated;
grant select, insert, update, delete on public.shared to authenticated;

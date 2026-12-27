-- Neue Supabase-Projekte geben Tabellen im Schema public nicht mehr automatisch für die API frei.
-- Ohne diese Rechte schlagen Datensicherung (kv) und Freunde (shared) fehl; die Zeilen-Regeln (RLS) gelten weiter.
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.kv to authenticated;
grant select, insert, update, delete on public.shared to authenticated;

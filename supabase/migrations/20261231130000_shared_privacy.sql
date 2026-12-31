-- Challenge-Daten (Name, Haken, Stimmung) sind nur noch für Teilnehmende derselben Challenge lesbar,
-- nicht mehr für jedes angemeldete Konto. Challenges selbst bleiben lesbar, damit das Beitreten per Code klappt.
create or replace function public.my_challenge() returns text
  language sql stable security definer set search_path = ''
  as $$ select data ->> 'joined' from public.shared where coll = 'progress' and id = auth.uid()::text $$;
revoke all on function public.my_challenge() from public, anon;
grant execute on function public.my_challenge() to authenticated;

drop policy if exists "shared_read" on public.shared;
create policy "shared_read" on public.shared
  for select to authenticated
  using (
    owner = (select auth.uid())
    or coll = 'challenges'
    or (coll = 'progress' and data ->> 'joined' = (select public.my_challenge()))
  );

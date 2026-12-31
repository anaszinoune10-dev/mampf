-- Challenges sind nur noch für ihre Teilnehmenden lesbar. Bisher konnte jedes angemeldete Konto alle Challenges samt Codes auflisten.
-- Beitreten geht über find_challenge: Wer den genauen Code kennt, bekommt genau diese eine Challenge.
create or replace function public.find_challenge(p_code text) returns table (id text, data jsonb)
  language sql stable security definer set search_path = ''
  as $$ select s.id, s.data from public.shared s where s.coll = 'challenges' and s.data ->> 'code' = upper(p_code) and length(p_code) = 6 limit 1 $$;
revoke all on function public.find_challenge(text) from public, anon;
grant execute on function public.find_challenge(text) to authenticated;

drop policy if exists "shared_read" on public.shared;
create policy "shared_read" on public.shared
  for select to authenticated
  using (
    owner = (select auth.uid())
    or (coll = 'challenges' and id = (select public.my_challenge()))
    or (coll = 'progress' and data ->> 'joined' = (select public.my_challenge()))
  );

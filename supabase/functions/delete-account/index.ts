// Löscht das Konto der angemeldeten Person samt aller Daten (Pflicht laut App-Store-Richtlinie 5.1.1(v)).
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const jwt = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { data, error } = await admin.auth.getUser(jwt);
  if (error || !data.user) return new Response(JSON.stringify({ error: 'auth' }), { status: 401, headers: cors });
  const del = await admin.auth.admin.deleteUser(data.user.id); // kv-Einträge verschwinden per "on delete cascade"
  if (del.error) return new Response(JSON.stringify({ error: 'delete' }), { status: 500, headers: cors });
  return new Response(JSON.stringify({ ok: true }), { headers: { ...cors, 'Content-Type': 'application/json' } });
});

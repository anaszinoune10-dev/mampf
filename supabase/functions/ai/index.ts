// Mampf KI-Server (Supabase Edge Function).
// Nimmt Anfragen der App an und leitet sie an Claude weiter. Der API-Schlüssel bleibt hier auf dem Server.
//
// Einrichten (einmalig):
//   supabase secrets set ANTHROPIC_API_KEY=...      (nie in den Code oder Chat schreiben)
//   supabase functions deploy ai
import Anthropic from 'npm:@anthropic-ai/sdk';

const client = new Anthropic({ apiKey: Deno.env.get('ANTHROPIC_API_KEY') });

// Günstiges, schnelles Modell für Schätzungen und Coach (Kosten ca. 0,5–2 € pro Pro-Nutzer und Jahr).
const MODEL = 'claude-haiku-5-5';
const MAX_TOKENS = 2048;

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-mampf-device',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

type Body = {
  system?: string;
  messages: Anthropic.MessageParam[];
  tools?: Anthropic.Tool[];
  json?: boolean;
};

function bad(status: number, error: string) {
  return new Response(JSON.stringify({ error }), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return bad(405, 'method');

  let body: Body;
  try {
    body = await req.json();
  } catch {
    return bad(400, 'json');
  }
  if (!Array.isArray(body.messages) || body.messages.length === 0 || body.messages.length > 40) return bad(400, 'messages');
  if (JSON.stringify(body).length > 6_000_000) return bad(413, 'too_large');

  try {
    const res = await client.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      system: body.system,
      messages: body.messages,
      tools: body.tools?.length ? body.tools.slice(0, 8) : undefined,
      output_config: { effort: 'low' },
    });
    if (res.stop_reason === 'refusal') return bad(422, 'refusal');
    return new Response(
      JSON.stringify({
        // Komplett zurückgeben: Denk-Blöcke müssen bei Werkzeug-Aufrufen unverändert zurückgeschickt werden.
        content: res.content,
        stop_reason: res.stop_reason,
        usage: res.usage,
      }),
      { headers: { ...cors, 'Content-Type': 'application/json' } },
    );
  } catch (e) {
    const status = e instanceof Anthropic.APIError && e.status ? e.status : 500;
    return bad(status === 429 ? 429 : 502, status === 429 ? 'rate' : 'upstream');
  }
});

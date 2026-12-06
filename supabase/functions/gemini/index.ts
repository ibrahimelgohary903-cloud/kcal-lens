/* Kcal Lens Gemini proxy.
   The Gemini key lives here as a Supabase secret (GEMINI_API_KEY) and never reaches the page.
   The page calls this function with the project's anon key; the function calls Gemini and
   returns the answer unchanged, so the app keeps the same request and response shape.
   Deploy:  supabase functions deploy gemini --project-ref <ref>
   Secret:  supabase secrets set GEMINI_API_KEY=<key>
*/
const ALLOWED = new Set(['gemini-3.5-flash-lite', 'gemini-3.8-flash']);
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);

  const url = new URL(req.url);
  const model = url.searchParams.get('model') || 'gemini-3.5-flash-lite';
  if (!ALLOWED.has(model)) return json({ error: 'unknown model' }, 400);

  const key = Deno.env.get('GEMINI_API_KEY');
  if (!key) return json({ error: 'proxy is not configured' }, 503);

  const body = await req.text();
  if (body.length > 6_000_000) return json({ error: 'body too large' }, 413);

  const upstream = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body },
  );
  const text = await upstream.text();
  return new Response(text, {
    status: upstream.status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  });
});

function json(o: unknown, status: number) {
  return new Response(JSON.stringify(o), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
}

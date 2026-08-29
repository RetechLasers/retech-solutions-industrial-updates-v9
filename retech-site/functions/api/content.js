// ===========================================================================
// Retech Solutions — admin content storage API (Cloudflare Pages Function)
//
// Served automatically at /api/content when this project is deployed to
// Cloudflare Pages via `npx wrangler pages deploy dist` (run from the project
// root so this functions/ folder is picked up). Dashboard drag-and-drop
// uploads do NOT include Functions — use the wrangler command.
//
//   GET  /api/content → returns the published site content (JSON)
//   POST /api/content → { "secret": "...", "content": { "retech_*": ... } }
//
// SETUP (one time, in the Cloudflare dashboard):
//   1. Storage & Databases → KV → Create a namespace (any name).
//   2. Workers & Pages → your Pages project → Settings → Bindings →
//      Add → KV namespace → Variable name: CONTENT_KV → pick the namespace.
//   3. (Recommended) Settings → Variables and Secrets → add ADMIN_SECRET
//      set to your admin panel password. Without it, the default
//      'retech2026' is used.
//   4. Redeploy for bindings to take effect.
// ===========================================================================

const KV_KEY = 'retech_site_content';
const MAX_BYTES = 12 * 1024 * 1024;
const DENY = new Set([
  'retech_admin_v1',
  'retech_admin_password_v1',
  'retech_admin_accounts_v1',
  'retech_api_secret_v1',
]);

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: JSON_HEADERS });

const kvMissing = () =>
  json(
    {
      error: 'kv_not_bound',
      hint: 'In the Cloudflare dashboard: Workers & Pages > your project > Settings > Bindings > Add > KV namespace, variable name CONTENT_KV. Then redeploy.',
    },
    500
  );

function timingSafeEqual(a, b) {
  const enc = new TextEncoder();
  const ab = enc.encode(String(a));
  const bb = enc.encode(String(b));
  if (ab.length !== bb.length) return false;
  let diff = 0;
  for (let i = 0; i < ab.length; i++) diff |= ab[i] ^ bb[i];
  return diff === 0;
}

export async function onRequestGet({ env }) {
  if (!env.CONTENT_KV) return kvMissing();
  const stored = await env.CONTENT_KV.get(KV_KEY);
  return new Response(stored || '{}', { headers: JSON_HEADERS });
}

export async function onRequestPost({ request, env }) {
  if (!env.CONTENT_KV) return kvMissing();
  const secret = env.ADMIN_SECRET || 'retech2026';

  const raw = await request.text();
  if (raw.length > MAX_BYTES) return json({ error: 'payload_too_large' }, 413);

  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ error: 'bad_request' }, 400);
  }
  if (
    !body ||
    typeof body !== 'object' ||
    typeof body.secret !== 'string' ||
    !body.content ||
    typeof body.content !== 'object' ||
    Array.isArray(body.content)
  ) {
    return json({ error: 'bad_request' }, 400);
  }
  if (!timingSafeEqual(body.secret, secret)) return json({ error: 'wrong_password' }, 403);

  const content = {};
  for (const [key, value] of Object.entries(body.content)) {
    if (typeof key === 'string' && key.startsWith('retech_') && !DENY.has(key)) {
      content[key] = value;
    }
  }

  await env.CONTENT_KV.put(KV_KEY, JSON.stringify(content));
  return json({ ok: true });
}

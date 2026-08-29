// ---------------------------------------------------------------------------
// Content persistence layer (host-agnostic)
//
// The site keeps all admin-managed content (careers, reviews, logos, events,
// contacts, photos, …) in localStorage under keys prefixed "retech_". This
// module makes the server the source of truth:
//
//   1. On boot (before React renders), hydrateFromServer() pulls the content
//      API and writes every content key into localStorage, so every visitor
//      on every device sees the admin-published content.
//   2. installContentSync() wraps localStorage.setItem/removeItem, so ANY
//      write to a retech_* content key schedules a debounced push of the full
//      content snapshot back to the server.
//   3. Logging into the admin panel captures the password (setApiSecret) and
//      immediately publishes whatever content this browser holds.
//
// TWO interchangeable backends — the client auto-detects which one exists:
//   • /api/content      → Cloudflare Pages Function + KV  (functions/api/content.js)
//   • /api/content.php  → PHP shared hosting              (public/api/content.php)
//
// Admin credential keys are NEVER synced. If no API is reachable (npm run
// dev, sandboxed previews), everything silently falls back to the old
// per-browser localStorage behaviour.
// ---------------------------------------------------------------------------

const API_CANDIDATES = ['./api/content', './api/content.php'];
const PREFIX = 'retech_';
const EXCLUDE = new Set([
  'retech_admin_v1', // admin session flag
  'retech_admin_password_v1', // legacy single password
  'retech_admin_accounts_v1', // admin accounts (contain passwords)
  'retech_api_secret_v1', // (defensive — lives in sessionStorage anyway)
]);
const SECRET_SS_KEY = 'retech_api_secret_v1';
const DEBOUNCE_MS = 900;

let apiUrl: string | null = null; // resolved endpoint, once discovered
let pushTimer: ReturnType<typeof setTimeout> | null = null;
let installed = false;

export function setApiSecret(pw: string): void {
  try {
    sessionStorage.setItem(SECRET_SS_KEY, pw);
  } catch {
    /* sandboxed contexts */
  }
  // Publish immediately on login: whatever content this browser currently
  // holds becomes the server's content. This is how existing (pre-sync)
  // edits get onto the server without having to re-edit anything.
  scheduleServerSave();
}

function getApiSecret(): string {
  try {
    return sessionStorage.getItem(SECRET_SS_KEY) || '';
  } catch {
    return '';
  }
}

function isSyncableKey(key: unknown): key is string {
  return typeof key === 'string' && key.startsWith(PREFIX) && !EXCLUDE.has(key);
}

async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs: number): Promise<Response> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

/** Pull server content into localStorage. Call once, before rendering. */
export async function hydrateFromServer(timeoutMs = 3000): Promise<void> {
  for (const candidate of API_CANDIDATES) {
    try {
      const res = await fetchWithTimeout(candidate, { cache: 'no-store' }, timeoutMs);
      if (!res.ok) continue;
      const data = await res.json(); // throws on HTML fallbacks / PHP source → next candidate
      if (!data || typeof data !== 'object' || Array.isArray(data)) continue;
      apiUrl = candidate;
      for (const [key, value] of Object.entries(data)) {
        if (!isSyncableKey(key)) continue;
        try {
          localStorage.setItem(key, JSON.stringify(value));
        } catch {
          /* quota — keep going */
        }
      }
      return;
    } catch {
      /* candidate unreachable/invalid → try the next one */
    }
  }
  /* No API found (dev server, preview sandbox, offline) → localStorage-only mode. */
}

/** Wrap localStorage so every content write schedules a server push. */
export function installContentSync(): void {
  if (installed) return;
  installed = true;
  try {
    const origSet = Storage.prototype.setItem;
    const origRemove = Storage.prototype.removeItem;
    Storage.prototype.setItem = function (key: string, value: string) {
      origSet.call(this, key, value);
      try {
        if (this === window.localStorage && isSyncableKey(key)) scheduleServerSave();
      } catch {
        /* never break the write */
      }
    };
    Storage.prototype.removeItem = function (key: string) {
      origRemove.call(this, key);
      try {
        if (this === window.localStorage && isSyncableKey(key)) scheduleServerSave();
      } catch {
        /* never break the removal */
      }
    };
  } catch {
    /* Storage locked down — content stays local-only. */
  }
}

export function scheduleServerSave(): void {
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = setTimeout(pushToServer, DEBOUNCE_MS);
}

async function pushToServer(): Promise<void> {
  const secret = getApiSecret();
  if (!secret) return; // not an authenticated admin session in this tab
  const content: Record<string, unknown> = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!isSyncableKey(key)) continue;
      const raw = localStorage.getItem(key);
      if (raw == null) continue;
      try {
        content[key] = JSON.parse(raw);
      } catch {
        /* skip malformed entries */
      }
    }
  } catch {
    return;
  }

  const targets = apiUrl ? [apiUrl] : API_CANDIDATES;
  let lastDetail = '';
  for (const target of targets) {
    try {
      const res = await fetchWithTimeout(
        target,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          // Strip this page's origin from any embedded asset URLs so published
          // content stays valid on every domain/deployment (Vite asset names
          // are content-hashed, so relative URLs survive redeploys).
          body: JSON.stringify({ secret, content }).split(window.location.origin).join(''),
        },
        8000
      );
      if (res.ok) {
        apiUrl = target;
        return;
      }
      lastDetail = `${res.status} ${await res.text().catch(() => '')}`;
      if (res.status === 403) {
        apiUrl = target; // right endpoint, wrong password — don't try others
        console.warn(
          '[Retech] Admin content NOT saved: the server password does not match your admin login password. On Cloudflare set the ADMIN_SECRET variable; on PHP hosting update $SECRET in api/content.php.'
        );
        return;
      }
    } catch (err) {
      lastDetail = String(err);
    }
  }
  console.warn('[Retech] Admin content NOT saved to server:', lastDetail || 'no API reachable');
}

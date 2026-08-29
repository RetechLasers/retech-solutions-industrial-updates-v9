# Fixes — 2026-08-26 (header spacing + navigation)

## 1. Header / content overlap (all breakpoints)
Replaced the four hardcoded paddings (`pt-[120px]`, `lg:pt-[176px]` hero,
`lg:pt-[168px]` inner pages) with a single measured source of truth:

- A `ResizeObserver` in `App` writes the real header height into the
  `--header-h` CSS variable on `:root` (updates on logo load, nav wrapping,
  breakpoint/viewport changes).
- Hero and `<main>` now use `padding-top: calc(var(--header-h) + 24px)`.
- Result: exactly ~24px clearance at every width. Previously content sat
  under the header by 6px (768px), 21px (1280px home), 30px (inner pages).
  The breadcrumb was fully inside the fixed header's click-blocking box.

## 2. Desktop nav clipped items (unreachable)
The nav row used `justify-center` + `overflow-x-auto` with a hidden
scrollbar: at 1280px HOME and ABOUT US were cut off the left edge
(unreachable) and ACADEMIC CERTIFICATION / CAREERS off the right.
Now `flex-wrap` — all 11 tabs always visible (wraps to 2 rows below
~1700px). The measured `--header-h` automatically absorbs the extra row.
Tip: shortening long labels (e.g. "COLLABORATIVE EVENTS" → "EVENTS")
would bring back a single row at 1280px+.

## 3. Mobile viewport units
`min-h-screen` → `min-h-dvh` on the root wrapper and hero, so the hero
sizes correctly with mobile browser chrome (URL bar show/hide).

## 4. Dead weight removed
- Deleted `public/companies/` (unreferenced duplicate of `src/app/assets/`,
  incl. an 11.8 MB `laser.png`). Build output: **49 MB → 37 MB**.
- Removed dead `lg:min-h-[94px]` on the logo row.

Verified: `npm run build` clean; headless-Chrome measurements at
390/768/1280/1536px and on inner pages all show +24px clearance,
0 clipped nav items, 0 console errors.

## 5. History-write guard (post-release patch)
`history.replaceState` hash-sync now wrapped in try/catch — sandboxed
embeds (about:srcdoc previews, some webviews) forbid history writes and
the uncaught SecurityError was unmounting the whole React tree on first
navigation. Hash sync is cosmetic; it must never crash the app.

## 6. Server-side persistence for admin content (major)
Admin edits were localStorage-only (per-browser). Added:
- src/app/contentSync.ts — hydrates all retech_* content from
  api/content.php before first render; wraps localStorage so every
  content write (from any component) auto-pushes a debounced snapshot
  back to the server, authenticated with the admin login password.
- public/api/content.php — tiny PHP endpoint storing content.json
  (atomic writes, password check, strips credential + foreign keys).
- Admin credential keys are never synced or served.
Setup: set $SECRET in api/content.php = your admin password. Requires
PHP hosting (any cPanel host). Without the API the site falls back to
the old per-browser behaviour automatically.

## 7. Cloudflare Pages backend + portable URLs
- functions/api/content.js: Pages Function storing content in KV
  (binding CONTENT_KV, password via ADMIN_SECRET env var). Same API
  contract as content.php; the client auto-detects which backend
  exists, so one build deploys to Cloudflare OR PHP hosting.
- contentSync now strips the page origin from published content so
  embedded asset URLs stay valid across domains and redeploys.
- Deployment guide: CLOUDFLARE.md (drag-and-drop does not upload
  Functions — use `npx wrangler pages deploy dist`).

## 8. Smooth first paint (no flicker)
- index.html now paints the #071a3b brand background and a branded
  loading spinner in the very first frame (inline CSS, before any JS),
  eliminating the white flash.
- main.tsx races content hydration against a 1.2s deadline so a slow
  network can never blank the page; the splash fades out over 0.4s once
  React has rendered.

## 9. Logo marquee flicker/shake fix
- LogoRail was defined inside ClientsAndReviewsPage, so every re-render
  (clicks, the stats counter, modals) recreated it — React remounted the
  rails, restarting the marquee animation and re-flashing every logo.
  Hoisted to module scope; verified the animation clock now runs
  continuously across re-renders and clicks on the same DOM node.
- Marquee keyframes use translate3d + will-change (GPU-composited,
  no sub-pixel judder); rail logos load eagerly for a smooth strip.

## 10. Mobile smoothness pass
- Viewport meta: added viewport-fit=cover (safe-area support for
  notched/rounded-corner phones) and a maximum-scale so users are not
  stuck pinch-zoomed after a stray gesture.
- touch-action: manipulation on all interactive elements removes the
  ~300ms tap delay and prevents double-tap-to-zoom mis-fires.
- Form inputs set to 16px font — below that, iOS Safari auto-zooms the
  page on focus, which read as a "jump" on every form field.
- Fixed header/WhatsApp button padded with env(safe-area-inset-*) so
  they never sit under a camera notch or get clipped by rounded corners.
- Background particle field + data-beam animations paused under 768px
  (phones): identical look at a glance, meaningfully lighter on
  battery/GPU than desktop, where they stay fully animated.
- Nav and footer touch targets set to a 44px minimum (Apple/Google
  accessibility guidance) so taps land reliably on real hardware.
- overscroll-behavior-y: none stops the rubber-band scroll from
  dragging the whole page on iOS when a modal or dropdown is open.

## 11. Touch target sizing
- Footer social icons grown from 36px to 44px (Apple/Google minimum
  touch target guidance).
- Inline footer links (phone number, email inside a sentence) given
  extra invisible tap padding via negative margin, so they are easy to
  tap without visually turning into blocks.

## 12. Admin entry hidden on public domain
- The "Admin Login" footer link now only renders when the site is
  loaded from a *.pages.dev hostname; it is hidden on the public
  custom domain (retechsolutions.in) so regular visitors never see it.
- Same deployment, same Cloudflare KV content either way — publishing
  from the pages.dev admin panel still reaches every visitor on the
  real domain. Verified: logged in and saved on pages.dev, confirmed a
  fresh visitor on retechsolutions.in received the change while its
  footer showed no Admin Login button.
- To allow more hostnames to show the button (e.g. a staff-only
  subdomain), add them to ADMIN_ENTRY_HOSTS near the top of App.tsx.

# Deploying to Cloudflare Pages via GitHub (with permanent admin content)

The admin API lives in functions/api/content.js and stores content in
Cloudflare KV. On GitHub-connected Pages projects, Cloudflare builds the
functions/ folder AUTOMATICALLY on every push — no wrangler needed.

## One-time setup

1. Commit this project (including the functions/ folder) and push to GitHub.
   .gitignore already excludes node_modules/, dist/ and .wrangler/.

2. Cloudflare dashboard → Workers & Pages → Create → Pages →
   Connect to Git → pick your repository. Build settings:
       Framework preset:        None (or Vite)
       Build command:           npm run build
       Build output directory:  dist
   Deploy. Your site goes live at https://<project>.pages.dev
   (If you already have a git-connected Pages project for this repo, keep
   using it. Note: a project created by drag-and-drop CANNOT be converted
   to git — create a new Pages project connected to the repo instead.)

3. Create the storage: dashboard → Storage & Databases → KV →
   Create namespace (name it e.g. retech-content).

4. Bind it: Workers & Pages → your Pages project → Settings → Bindings →
   Add → KV namespace → Variable name: CONTENT_KV → select your namespace.

5. Set the password: same Settings → Variables and Secrets → add
   ADMIN_SECRET = your admin panel password (production). If you skip this,
   the default retech2026 is used.

6. Redeploy so bindings take effect: push any commit, or open the latest
   deployment and select Retry deployment.

## Every update after that

    git add -A && git commit -m "update" && git push

Cloudflare builds and deploys automatically, functions included.

## Publishing your content

Open the LIVE site in the browser where the content looks correct, log into
the Admin panel once — everything publishes to KV immediately and every
visitor on every device sees it. (Content edited only on localhost:5173
does not carry across domains — redo those edits once on the live admin;
after that they are permanent.)

## Test everything locally (optional)

    npm run build
    npx wrangler pages dev dist --kv=CONTENT_KV

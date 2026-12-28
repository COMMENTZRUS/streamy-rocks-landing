# Cloudflare Pages Deployment Guide (`streamy.rocks`)

Migrating `streamy.rocks` from GitHub Pages to **Cloudflare Pages** removes GitHub Pages' 100 GB/month soft bandwidth ceiling (Cloudflare Pages includes unlimited static bandwidth across 300+ edge locations) and activates production security headers (`_headers`), immutable asset caching (`/assets/*`), and edge redirects (`_redirects`).

## Included Production Configuration

- [`wrangler.toml`](./wrangler.toml) — Declares project `streamy-rocks-landing` with `pages_build_output_dir = "."` (zero build step).
- [`_headers`](./_headers) — Enforces HSTS (`max-age=31536000; includeSubDomains; preload`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `Cache-Control: public, max-age=31536000, immutable` on `/assets/*`, and `max-age=0, must-revalidate` on HTML.
- [`_redirects`](./_redirects) — Canonicalizes `www.streamy.rocks` -> `streamy.rocks`, maps vanity routes (`/docs`, `/buy`, `/order`, `/shop`, `/whitepaper`, `/guide`), and forwards dynamic app routes (`/activate`, `/dashboard/*`, `/watch/*`) to `https://app.streamy.rocks` without breaking explicit `.html` routes (`preorder.html`, `roadmap.html`, `panorama.html`, `developers.html`).

---

## Option A: 1-Command Deploy with Wrangler CLI

1. Authenticate once (if not already logged in):
   ```bash
   npx wrangler login
   ```

2. Create the Cloudflare Pages project once (first deploy only):
   ```bash
   npx wrangler pages project create streamy-rocks-landing --production-branch=master
   ```

3. Deploy directly from the repository root:
   ```bash
   npx wrangler pages deploy . --project-name=streamy-rocks-landing --branch=master
   ```

4. Local preview (emulates `_headers` and `_redirects`):
   ```bash
   npx wrangler pages dev .
   ```

---

## Option B: Automated Git Deploys via Cloudflare Dashboard

1. Open **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
2. Select the `streamy-rocks-landing` repository.
3. Configure build settings:
   - **Project name:** `streamy-rocks-landing`
   - **Production branch:** `master`
   - **Framework preset:** `None`
   - **Build command:** *(leave empty)*
   - **Build output directory:** `.` (or `/` root)
4. Click **Save and Deploy**. Every push to `master` automatically publishes to `https://streamy-rocks-landing.pages.dev` and any attached custom domains.

---

## Custom Domain Cutover (`streamy.rocks` & `www.streamy.rocks`)

1. Ensure the `streamy.rocks` DNS zone is active on Cloudflare (or ready at your registrar).
2. In **Cloudflare Dashboard → Workers & Pages → `streamy-rocks-landing` → Custom domains**:
   - Click **Set up a custom domain** → enter `streamy.rocks` → confirm DNS activation.
   - Click **Set up a custom domain** → enter `www.streamy.rocks` → confirm DNS activation (automatically redirects to apex via `_redirects`).
3. Replace legacy GitHub Pages DNS records in **Cloudflare DNS → Records**:
   - **Remove** the 4 legacy GitHub Pages `A` records (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`).
   - **Verify** Cloudflare Pages created (or manually add) proxied `CNAME` records:

     | Type  | Name  | Target                              | Proxy Status |
     | ----- | ----- | ----------------------------------- | ------------ |
     | CNAME | `@`   | `streamy-rocks-landing.pages.dev`   | Proxied      |
     | CNAME | `www` | `streamy-rocks-landing.pages.dev`   | Proxied      |

   *(Do NOT modify the `app` DNS record pointing to `app.streamy.rocks`.)*
4. Under **SSL/TLS → Overview**, set encryption mode to **Full (strict)** and enable **Always Use HTTPS** under **SSL/TLS → Edge Certificates**.
5. Once HTTPS certificates show **Active**, optionally disable GitHub Pages in GitHub repository **Settings → Pages** so only Cloudflare Pages serves `streamy.rocks`.

---

## Post-Cutover Verification

```bash
# Verify security headers + HTML cache policy
curl -sI https://streamy.rocks/ | grep -iE 'strict-transport|x-content-type|x-frame|referrer-policy|permissions-policy|cache-control'

# Verify immutable 1-year caching on static WebP assets
curl -sI https://streamy.rocks/assets/images/testimonial-sarah.webp | grep -iE 'content-type|cache-control|content-length'

# Verify canonical www -> apex redirect and preorder route
curl -sI https://www.streamy.rocks/preorder.html | grep -iE '^http/|location:'
```

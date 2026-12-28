# streamy.rocks

Self-hosted multi-page static build of **Streamy.Rocks**, ready for **Cloudflare Pages** (unlimited static bandwidth, zero 100 GB/mo GitHub Pages soft cap) with zero third-party site builder dependencies.

## Pages & Key Files

- `index.html` — Main landing page, Streamy OS protocol overview, dual-chain USDC split simulator, and HDMI stick FCC progress
- `preorder.html` — Founders Batch #1 ($169.00 USD / 169.00 USDC) hardware pre-order storefront with Stripe Card / Apple Pay, Solana/Ethereum USDC, and $0 reservation checkout (configured via `preorder-config.js`, `preorder.js`, and scoped `preorder.css`)
- `roadmap.html` — Current engineering status, 4-phase roadmap, and hardware launch readiness
- `panorama.html` — Panorama Protocol integration for democratized video ads across Streamy
- `developers.html` — Interactive Developer Hub (Architecture & Quickstart, REST API Reference, Dual-Chain USDC Splitters, Android TV & Hardware)
- `404.html`, `robots.txt`, `sitemap.xml` — Static error page and search engine discovery metadata
- `assets/docs/Streamy-Stablecoin-Flow-Guide.pdf` — Streamy Stablecoin Flow Guide (USDC settlement architecture)

> **Dynamic App & API Routes:** Interactive web app routes (`/activate`, `/dashboard/revenue`, `/watch/*`) and REST endpoints (`/api/*`) are hosted separately at **`https://app.streamy.rocks`**, while static marketing and docs live on **`https://streamy.rocks`**.

## Hosting & Custom Domain (Cloudflare Pages — Recommended)

Production deployment uses **Cloudflare Pages** (`wrangler.toml`, `_headers`, `_redirects`) for unlimited global edge bandwidth, strict security headers, and 1-year immutable asset caching on `/assets/*`.

Quick deploy via Wrangler:

```bash
npx wrangler pages deploy . --project-name=streamy-rocks-landing --branch=master
```

See [`CLOUDFLARE_PAGES.md`](./CLOUDFLARE_PAGES.md) for full Wrangler deploy, Git integration, and `streamy.rocks` DNS cutover instructions.

### Legacy Fallback: GitHub Pages

- **Branch / Folder:** `master` / `/` (root)
- **Custom Domain (`CNAME`):** `streamy.rocks`
- **Jekyll:** Disabled via `.nojekyll`

### Required DNS Records (Registrar / DNS Provider)

Point the apex domain `streamy.rocks` to GitHub Pages IPv4 addresses and `www` to `commentzrus.github.io`:

| Type  | Name | Value |
| ----- | ---- | ----- |
| A     | `@`  | `185.199.108.153` |
| A     | `@`  | `185.199.109.153` |
| A     | `@`  | `185.199.110.153` |
| A     | `@`  | `185.199.111.153` |
| CNAME | `www` | `commentzrus.github.io` |

Once DNS propagates, GitHub Pages automatically issues an HTTPS certificate for `streamy.rocks`.

## Local Preview

Open `index.html` in a browser, or run any static file server from this directory:

```bash
npx serve .
```

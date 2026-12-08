# streamy.rocks

Self-hosted multi-page static build of **Streamy.Rocks**, deployed directly on **GitHub Pages** with zero third-party site builder dependencies.

## Pages

- `index.html` — Main landing page, current Streamy OS status, and HDMI stick FCC progress
- `roadmap.html` — Current engineering status, 4-phase roadmap, and hardware launch readiness
- `panorama.html` — Panorama Protocol integration for democratized video ads across Streamy
- `developers.html` — Interactive Developer Hub (Architecture & Quickstart, REST API Reference, Dual-Chain USDC Splitters, Android TV & Hardware)

## Hosting & Custom Domain (GitHub Pages)

- **Branch / Folder:** `master` / `/` (root)
- **Custom Domain (`CNAME`):** `streamytv.xyz`
- **Jekyll:** Disabled via `.nojekyll`

### Required DNS Records (Registrar / DNS Provider)

Point the apex domain `streamytv.xyz` to GitHub Pages IPv4 addresses and `www` to `commentzrus.github.io`:

| Type  | Name | Value |
| ----- | ---- | ----- |
| A     | `@`  | `185.199.108.153` |
| A     | `@`  | `185.199.109.153` |
| A     | `@`  | `185.199.110.153` |
| A     | `@`  | `185.199.111.153` |
| CNAME | `www` | `commentzrus.github.io` |

Once DNS propagates, GitHub Pages automatically issues an HTTPS certificate for `streamytv.xyz`.

## Local Preview

Open `index.html` in a browser, or run any static file server from this directory:

```bash
npx serve .
```

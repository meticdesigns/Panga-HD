# Panga HD

A Next.js asset library for Zambian logos and maps, with free PNG, SVG and PDF downloads, password-protected uploads and one optional curated sponsor banner.

## Development

Requires Node.js 22 or later.

```sh
npm ci --cache /workspace/.npm-cache
npm run seed
cp .env.example .env.local
# Set ADMIN_PASSWORD to a strong password, and NEXT_PUBLIC_CONTACT_EMAIL
# to your actual public requests/takedown email address.
npm run dev
```

The seed command preserves an existing library. Its three downloadable maps are original **illustrative samples**, not authoritative geography. Upload your finished maps and remove the samples in `/admin`. No third-party brand assets are bundled.

Visit `/admin` to sign in. Upload a separate PNG, SVG and PDF for each asset (10 MB maximum per file), with a description and ownership information. Downloads serve the uploaded files directly, without converting them. SVG files must be self-contained; links, scripts, embedded content and external references are rejected. Admin sign-in is disabled until `ADMIN_PASSWORD` is configured. Changing that password invalidates sessions. Do not commit passwords.

## Checks and production

```sh
npm run typecheck
npm run build
npm start
```

Set both environment variables before a production build. The contact email is public. Without it, contact dialogs explain that the contact channel is pending. Avenir is used where installed, with Manrope and system fallbacks. To guarantee Avenir on every device, supply licensed webfont files and configure `@font-face`; the proprietary font is not included.

Assets, uploads and banner settings persist in `data/`, which is ignored by Git. Set `PANGA_DATA_DIR` to an absolute directory to use a different durable storage location. **Deploy as one Node.js instance with durable storage and backups for this directory.** The filesystem implementation is not suitable for ephemeral serverless storage or multiple replicas. For that deployment model, replace it with object storage and a database. Live server processes do not survive environment snapshots. No traffic analytics or automated advertising thresholds are included; the admin manually enables the single banner placement when ready.

Third-party logos remain the property of their owners; the site provides attribution and a removal-request contact path. A disclaimer does not grant distribution rights. Only upload files you have permission to distribute.

## Browser smoke test

After `npm run build`, run `npm run test:smoke`. This uses Playwright and Chromium (system Chromium when available, otherwise the Playwright browser; override with `PLAYWRIGHT_CHROMIUM_PATH`). It starts a separate production server on port 3001 with a temporary random admin password and an isolated temporary data directory. It exercises public and admin workflows, malformed request handling, and deletion of uploaded files without touching your real assets or banners. Port 3001 must be available. Desktop and mobile screenshots are saved to `/tmp/panga-desktop.png` and `/tmp/panga-mobile.png`.

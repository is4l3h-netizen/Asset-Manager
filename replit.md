# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Contains the Ertikaz Risk & Crisis Association digital platform — a comprehensive Arabic-language institutional CMS for a Saudi nonprofit organization.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod, `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (ESM bundle)
- **Frontend**: React + Vite (Arabic RTL, Tajawal + IBM Plex Sans Arabic fonts)
- **Rich Text**: Tiptap editor with image upload
- **Object Storage**: Google Cloud Storage (presigned URL upload flow)
- **Auth**: bcryptjs password hashing

## Ertikaz Platform

Full-stack CMS institutional web platform for "ارتكاز للمخاطر والأزمات":

### Frontend Pages
- `/` — Home page with hero, impact stats, featured news, projects grid
- `/projects` — Projects grid with status filter (active/completed/upcoming)
- `/projects/:id` — Project detail with goals, impact metrics, progress, donation button
- `/news` — Media center with category/year/search filters
- `/news/:id` — News article detail with related articles
- `/governance` — Governance & transparency documents (NCNP compliance)
- `/contact` — Contact form with subject, phone, email; sends to DB inbox
- `/admin` — Full CMS admin panel (credentials: admin/ertikaz2024)

### Admin Panel (7 sections)
- **Dashboard** — Stats, project status, activity feed
- **Projects** — CRUD with Tiptap rich editor, image upload, donation URL (Maysir), SEO
- **News** — CRUD with rich editor, image upload, featured toggle, SEO
- **Governance** — Year/Section/File hierarchy with file upload to object storage
- **Contact Inbox** — Read/reply/delete messages from contact form
- **Users** — CRUD users with roles (admin/editor/viewer), bcrypt passwords
- **Settings** — 7 groups: General, Appearance/Colors (HSL), Contact/Social, WhatsApp, SEO, Analytics, Advanced

### AI Features (Gemini-powered)
- **News AI Writer** (`/api/news/ai-generate`, SSE streaming): Generate full Arabic news articles from topic + angle + keywords. Streams progressively with `##TITLE##`, `##SUMMARY##`, `##CATEGORY##`, `##CONTENT##`, `##META_TITLE##`, `##META_DESC##` markers. Frontend: `AdminNews.tsx` with dual mode (يدوي / ذكاء اصطناعي)
- **News Field Extractor** (`/api/news/ai-extract-fields`): Fill title/summary/category/SEO fields from existing article content
- **Governance AI Writer** (`/api/governance/ai-generate`, SSE streaming): Generate governance documents
- All AI routes use `requireAdminAuth` middleware, shared `getGeminiConfig()` (DB key or env fallback), model default: `gemini-2.5-flash`

### CMS Features (Settings-driven)
- Dynamic CSS variables (primary/accent colors) from site_settings
- Custom CSS injection per-site
- Google Analytics GA4 dynamic injection
- Google Tag Manager (GTM) dynamic injection
- Google Site Verification meta tag
- Custom header/footer script injection
- WhatsApp floating button (configurable number + default message)
- IBM Plex Sans Arabic + Tajawal fonts
- `robots.txt` and `sitemap.xml` served at the site root (generated at build time by `seoFilesPlugin` in `artifacts/ertikaz/vite.config.ts`, and via dev middleware in `vite dev`). Both use `SITE_URL` for absolute URLs; `robots.txt` allows all, disallows `/webadmin`, and points to the sitemap; `sitemap.xml` lists all 10 static public routes (home, about, programs, projects, news, governance, volunteer, contact, privacy, terms) with `lastmod`, `changefreq`, and `priority`.
- Per-project donation button (external link)
- Social share previews: per-route Open Graph + Twitter Card tags are injected server-side by the api-server SPA fallback (`artifacts/api-server/src/lib/socialMeta.ts`) — required because crawlers (WhatsApp/X/LinkedIn/Facebook) do not run client JS. The renderer rewrites `<title>`, description, canonical, og:* and twitter:* tags in `index.html` per request based on the path, and for `/news/:id`, `/projects/:id`, `/programs/:slug` it loads the actual record from Postgres so each article/project gets its own title, summary, and image. Absolute URLs use `SITE_URL` env if set, otherwise the request's `X-Forwarded-Proto`/`X-Forwarded-Host` (so production domain works automatically). Static base tags also exist in `index.html` (with `%VITE_SITE_URL%` substituted by Vite at build time) as a fallback for any deploy that bypasses the api-server. The browser-side `useDocumentMeta` hook (`src/hooks/useDocumentMeta.ts`) keeps the tags in sync after client-side navigation for UX, but is non-authoritative for crawlers. Branded 1200×630 share-preview JPGs are auto-generated for each `/news/:id`, `/projects/:id`, `/programs/:slug` record that has an `imageUrl` — composed via `sharp`+SVG (Tajawal Arabic font, navy/gold Ertikaz branding, logo top-right, footer brand strip) by `src/lib/socialImage.ts`, served at `GET /api/social-cards/{news|projects|programs}/:id.jpg`, and cached in object storage under `social-cards/<key>` keyed by record id + image+title hash; in-flight dedup avoids duplicate generation. Records without an `imageUrl` fall back to the existing static `/images/og-{news|projects|programs}.jpg`. Bundled Tajawal Regular/Medium/Bold TTFs in `assets/fonts/` are wired into librsvg via `src/lib/fonts.ts` (writes a fontconfig file at boot) so SVG-text rendering picks up Arabic glyphs.

### Design
- Full Arabic RTL layout
- Navy primary `HSL(228 57% 22%)`, Gold accent `HSL(37 66% 47%)`
- Real Ertikaz logo (logo-nobg.png)
- Saudi government-grade design (ncnp.gov.sa inspired)
- Responsive for mobile and desktop

## Database Tables
- `projects` — Projects with donation fields, content, SEO
- `news` — News articles with SEO
- `governance_documents` — Legacy governance docs
- `governance_sections` — Year-based section hierarchy
- `governance_files` — Files per section
- `site_settings` — All CMS configuration key-value pairs
- `cms_users` — CMS users with bcrypt hashed passwords and roles
- `contact_messages` — Contact form inbox

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)

## Admin Credentials
- Username: `admin` / Password: `ertikaz2024`
- API Token: `ertikaz-admin-2024` (Bearer or X-Admin-Token header)

## Object Storage
- Provider: Google Cloud Storage
- Upload flow: POST /api/storage/uploads/request-url → PUT presigned URL → serve via GET /api/storage/public-objects/{path}
- Env vars: DEFAULT_OBJECT_STORAGE_BUCKET_ID, PUBLIC_OBJECT_SEARCH_PATHS, PRIVATE_OBJECT_DIR

## Deployment Notes
- **Critical:** `.replit` has `deploymentTarget = "autoscale"` and lists two artifacts: `artifacts/api-server` and `artifacts/mockup-sandbox`.
- **mockup-sandbox is a development-only canvas tool** and is NOT meant to be deployed. Per the artifacts skill, its production columns are all dashes — it has no production run/build/serve.
- Including `mockup-sandbox` in the `[[artifacts]]` block of `.replit` causes deployment to silently fail after "Created Repl layer" because autoscale cannot create a service for a non-deployable artifact.
- **Fix:** Remove the `[[artifacts]] id = "artifacts/mockup-sandbox"` block from `.replit`. Only `artifacts/api-server` should remain there for production.
- The api-server's build chain already builds the ertikaz frontend and serves it statically from `/`, so a single api-server artifact covers the entire public site.

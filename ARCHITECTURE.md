# Kronika 82 architecture

## System shape

Kronika 82 is a lightweight newspaper site deployed on Vercel. Public pages are static HTML, CSS, and browser JavaScript. Dynamic article rendering and privileged operations are implemented as Vercel Functions under `api/`, with reusable server-only helpers under `lib/`.

The canonical production origin is `https://kronika82.vercel.app`. Preview and historical deployment hosts must never be emitted as canonical or other public production URLs.

## Components

- `index.html`, `archive.html`, `section.html`, and `site.js` render public navigation and article lists.
- `search.html` and `search.js` provide the reader-gated search UI; `api/search.js` reads the published article corpus through the anon/publishable Supabase configuration and returns at most 40 ranked results without full article content.
- `api/article.js` renders server-side article pages under `/a/<slug>` with canonical and Open Graph metadata.
- Article bodies use the same deliberately limited Markdown subset in `article.js` and `api/article.js`: headings, bullet lists, bold, and italic text only.
- `article-layout.js` is the shared article-image classifier for SSR-emitted and client-rendered article markup; it derives layout only from the loaded image's natural dimensions.
- `front-final.css` is the single owner of the homepage shell (`.home-layout`) and homepage banner (`.home-ad*`) layout, visibility, sticky positioning, and natural-size behavior.
- `admin*.html` and `admin*.js` provide authenticated editorial workflows.
- `admin-dashboard.css` owns shared CMS/auth-recovery styling extracted from public sheets, including admin primitives, responsive rules, editorial gallery controls, and destructive-action states. Page-specific admin rules may remain beside their page markup; public stylesheets contain no confirmed admin-only selectors.
- `supabase-config.js` contains public browser configuration; `lib/supabase-server.js` and server functions handle privileged Supabase access.
- `middleware.ts` and `vercel.json` define access and routing behavior.
- `manifest.webmanifest`, `pwa.js`, and `sw.js` provide the production PWA shell.
- `robots.txt` and `sitemap.xml` describe public crawler entry points; response-level indexing policy remains controlled by `vercel.json`.

## Major flows

1. Public pages load published content from Supabase and fall back safely when data is unavailable.
2. `/a/<slug>` is rewritten to `api/article.js`, which emits production canonical and Open Graph URLs.
3. `/api/search` pages through published articles, normalizes Polish text accent-insensitively, ranks title/summary/content matches, and fails closed when the corpus exceeds 2,000 records; a future larger corpus should move to database full-text search.
4. Editorial authentication runs in the browser against Supabase. Password-reset links return to `/reset-password.html` on the requesting origin, which must be allow-listed in Supabase.
5. Operations requiring service credentials run only in Vercel Functions.

## Invariants

- Service-role keys, secret keys, newsletter credentials, and access passwords remain server-only and uncommitted.
- Public search uses only the anon/publishable Supabase key, filters `status=published` and non-null `published_at` in PostgREST, and repeats those eligibility checks fail-closed before emitting a result.
- The production origin is the only canonical/public origin emitted by application code and production documentation.
- Preview URLs remain usable for verification but are not rewritten or promoted to canonical URLs.
- SSR-emitted and client-rendered articles use the same `article-layout.js` classifier: images at least as tall as wide are compact, landscape images are wide, and missing or invalid dimensions never imply compact layout.
- Public pages never load `admin-dashboard.css`; every admin page loads it last, after shared public primitives, while `reset-password.html` reuses the same auth-recovery components without becoming a CMS page.
- Homepage CSS switches from the mobile banner and block layout at `max-width:900.98px` to the sticky desktop banner and sidebar grid at `min-width:901px`; banners retain natural proportions without cropping or upscaling.
- Article body text is HTML-escaped before the limited Markdown renderer emits its controlled tag set; author-supplied HTML is never executed.
- Security headers, password gating, indexing policy, and newsletter behavior change only under explicitly scoped work.

## Local editorial recovery

`editor-drafts.js` persists owner-scoped editorial fields and photo bytes in IndexedDB. Atomic revision checks fork concurrent writes. Session notifications revalidate access without resetting an initialized editor. Publication retains local recovery until the server save, gallery and required newsletter succeed and published status/slug are confirmed. Only the matching revision is tombstoned before the existing article redirect. Draft saves retain local recovery. Browser storage is local to the profile/origin and subject to quota or deletion.

## Public sharing
Published-only /s/:slug returns server-rendered OG metadata through api/share.js, with no body selection and no-store caching. Browser-only navigation leads to protected /a/:slug. share-meta.js supplies consistent automatic title/lead/public-image selection in server and editor. Reader share/copy controls use /s links. See docs/SHARE-PREVIEWS-20261107.md.

Article sharing uses the shared article-share.js in SSR and legacy dynamic views. The WhatsApp action encodes only the visible title and canonical public /s/ URL in a wa.me link; it does not read the protected body.

### 2026-12-22 · Na stole i HomeStack

Edytor wstawia sekcję Markdown do treści. Po wstawieniu działa zwykły zapis szkicu. GET /api/kitchen sprawdza własny token serwera (w repozytorium tylko SHA-256), zwraca jedynie opublikowane wpisy na-stole. Rotacja wymaga zmiany skrótu i lokalnego tokenu. Dotychczasowe artykuły pozostają bez zmian.

Synchronizacja przyrostowa używa nagłówka X-Kitchen-Known ze skrótami SHA-256 pobranych artykułów. Brak nagłówka oznacza pełny odczyt.

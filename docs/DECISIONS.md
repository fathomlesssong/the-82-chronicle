# Durable decisions

## DEC-009 — Open the article after successful publication

- State: `DONE`
- Decision: After the editor confirms a published save, gallery persistence, and any requested newsletter send, navigate to `/a/<slug>` using the slug returned by the save. Keep the editor and error message on failure; preserve the existing draft-save behavior.
- Rationale: Publishing should take the editor directly to the saved article without hiding partial failures or rebuilding an existing slug from its title.

## DEC-001 — Canonical production origin

- State: `DONE`
- Decision: Use `https://kronika82.vercel.app` as the canonical production origin in public metadata, sitemap entries, runtime URL fallbacks, and production documentation.
- Rationale: A single stable origin prevents duplicate canonical identities and keeps generated links aligned with the renamed Vercel project.

## DEC-002 — Server-only secrets

- State: `DONE`
- Decision: Supabase privileged keys, newsletter credentials, and the reader access password remain server-side environment values and are never embedded in public assets.
- Rationale: Browser-delivered files are public and cannot safely contain privileged credentials.

## DEC-003 — Explicit test-file runner

- State: `DONE`
- Decision: `npm test` discovers sorted `scripts/test-*.cjs` files and runs each one in a separate Node process through `scripts/run-tests.mjs`.
- Rationale: Passing a shell-expanded list of test files directly to Node executes only the first file and treats the remaining paths as arguments.

## DEC-004 — Shared article image layout classifier

- State: `DONE`
- Decision: Use `article-layout.js` as the single classifier for SSR-emitted and client-rendered article markup, based on the loaded image's natural width and height.
- Rationale: Both delivery paths must assign identical layout classes for identical image dimensions without duplicating ratio logic or assuming that every article image is compact.

## DEC-005 — Admin CSS ownership boundary

- State: `DONE`
- Decision: Keep confirmed CMS and auth-recovery selectors in `admin-dashboard.css`, loaded last by admin/auth-recovery pages and never by public pages.
- Rationale: A single admin owner removes unused CSS from the public payload while preserving the established cascade, responsive behavior, and computed styles.

## DEC-006 — Homepage shell and banner CSS ownership

- State: `DONE`
- Decision: Keep `.home-layout`, its feed boundary, and `.home-ad*` layout, visibility, sticky, and natural-size rules exclusively in `front-final.css`, preserving the `900.98px`/`901px` switch.
- Rationale: A single late-loaded owner removes legacy crop and fixed-height overrides while preserving the established homepage geometry and banner behavior.

## DEC-007 — Reader-gated published article search

- State: `DONE`
- Decision: Serve `/api/search` through the existing reader password gate using only anon/publishable Supabase access, accent-insensitive Polish normalization, and a fail-closed 2,000-record corpus guard; do not expose full article content or use service-role access.
- Rationale: Search must preserve the publication and RLS boundary while remaining deterministic at the current small scale. A larger corpus should replace in-function scanning with database full-text search.

## DEC-008 — Safe limited Markdown for article bodies

- State: `DONE`
- Decision: Render only headings, bullet lists, bold, and italic syntax in article bodies, escaping author text before emitting controlled HTML tags in both client and server renderers.
- Rationale: Editors get the formatting they need without a WYSIWYG editor, Markdown dependency, or executable author-supplied HTML.

## DEC-010 — Durable local editorial drafts

- State: `DONE` (implementation; production verification recorded in release report).
- Decision: Preserve initialized same-user editor state; persist text, image bytes and metadata in IndexedDB, fork conflicting revisions, and remove only the successfully published revision after every required operation succeeds.
- Rationale: Authentication notifications and browser restarts must not silently discard editorial work. Existing publication redirect, newsletter and image processing remain authoritative.
- Scope: Local profile/origin only; no session/token/password storage or cross-device backup.

## DEC-011 — Published-only public share metadata

- State: DONE (deployed and verified; see docs/SHARE-PREVIEWS-20261107.md).
- Decision: Separate /s links serve allowlisted metadata with status verification and no body; /a remains gated for every User-Agent. Automatic editor preview reuses existing fields without changing draft storage.
- Rationale: Social crawlers need initial HTML while readers still require access. Avoid auth bypass and extra schema risk.

## DEC-012 — Dedicated WhatsApp sharing

- State: DONE (deployed and verified; see docs/WHATSAPP-20261107.md).
- Decision: Add a visible, keyboard-accessible WhatsApp link with an inline decorative icon alongside existing share/copy actions in both article views, without a new dependency. Encode the title and canonical /s/ URL only.
- Rationale: Explicit sharing avoids accidentally copying a protected /a/ URL and works through WhatsApp’s app/web entry point.

## DEC-013 — Two article sharing actions

- State: DONE (implemented; deployment verification follows).
- Decision: Show only WhatsApp and a matching copy button, with feedback after action and a selected read-only URL on clipboard failure. Both views retain title plus canonical /s/ WhatsApp encoding.
- Rationale: Clear, accessible actions without redundant links or idle feedback space.

### 2026-12-22 · Na stole i HomeStack

Edytor wstawia sekcję Markdown do treści. Po wstawieniu działa zwykły zapis szkicu. GET /api/kitchen sprawdza własny token serwera (w repozytorium tylko SHA-256), zwraca jedynie opublikowane wpisy na-stole. Rotacja wymaga zmiany skrótu i lokalnego tokenu. Dotychczasowe artykuły pozostają bez zmian.

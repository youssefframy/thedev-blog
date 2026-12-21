# Umami Analytics Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Self-host Umami (Vercel + Neon Postgres) and wire thedev-blog to send pageviews and custom events to it.

**Architecture:** Umami runs as its own Vercel project from a fork of umami-software/umami, with all data in one Neon database. The blog only loads Umami's script and emits events via `data-umami-event` attributes plus two small JS hooks.

**Tech Stack:** Umami (Next.js), Vercel, Neon Postgres, Astro 7 (`ClientRouter`), `astro:env` client schema.

**Spec:** `docs/superpowers/specs/2026-12-21-umami-analytics-design.md`

## Global Constraints
- Umami is a separate Vercel project and repo (fork), never inside thedev-blog.
- Env on Umami: `DATABASE_URL` (Neon **pooled** string), `APP_SECRET`. Change the default admin login (`admin` / `umami`) immediately.
- Host on a subdomain, e.g. `stats.thedev-blog.tech`.
- Script URL and website ID are public: `context: 'client', access: 'public'`.
- Script renders only when both env vars are set and not in dev.
- Nothing is deployed or created in Vercel/Neon without the user's explicit go-ahead at that step.
- Neon free tier is ~0.5 GB.

## Review Focus
- Env vars unset (local/preview): no script tag, no console errors, `umami.track` calls are no-ops.
- `window.umami` not yet loaded (deferred script, ad-blocker): event hooks must not throw.
- Client-side navigation via `ClientRouter`: script must not be duplicated and each route change must count one pageview.
- Newsletter failed validation / failed fetch must not fire `newsletter-subscribe`.
- Search results are rendered dynamically: attributes must still fire.

## File Structure
- Modify `astro.config.mjs`: add two public env fields.
- Modify `src/components/BaseHead.astro`: script tag.
- Modify `PostCard.astro`, `FeaturedCard.astro`, `SearchOverlay.astro`, `LangSwitcher.astro`, `Newsletter.astro`: events.
- Create `src/lib/analytics.ts`: `track(event, data?)` safe wrapper.
- Create `src/scripts/outbound-links.ts`: delegated outbound-click listener, imported from `BaseLayout.astro`.

---

### Task 1: Deploy Umami (infra, user-gated)

**Files:** none in thedev-blog. A fork repo `umami` under the user's GitHub (`youssefframy`).

**Interfaces:** Produces `UMAMI_URL` (e.g. `https://stats.thedev-blog.tech`) and `WEBSITE_ID` (UUID).

- [ ] **Step 1:** User runs `! vercel login` (`vercel whoami` currently fails). No neon.tech account needed: Neon is provisioned from inside Vercel. SQLite is not an option (Umami supports only PostgreSQL/MySQL; Vercel has no persistent disk).
- [ ] **Step 2:** `gh repo fork umami-software/umami --clone=false` (after user go-ahead), create the Vercel project from the fork, then **Storage -> Create Database -> Neon** so Vercel injects `DATABASE_URL` (pooled). Set `APP_SECRET` (`openssl rand -hex 32`). If migrations fail on the pooled URL, use `DATABASE_URL_UNPOOLED` for the migrate step.
- [ ] **Step 3:** Deploy (user go-ahead required). Verify: `curl -sI https://<deployment>/script.js` returns 200 and `/login` renders.
- [ ] **Step 4:** User logs in as `admin`/`umami`, changes the password, adds website `thedev-blog.tech`, copies the website ID.
- [ ] **Step 5:** Add the custom domain `stats.thedev-blog.tech` (DNS record by user); verify `curl -sI https://stats.thedev-blog.tech/script.js` returns 200.

### Task 2: Env schema and script tag

**Files:** Modify `astro.config.mjs`, `src/components/BaseHead.astro`; Create `src/lib/analytics.ts`.

**Interfaces:**
- Produces: env `PUBLIC_UMAMI_SCRIPT_URL`, `PUBLIC_UMAMI_WEBSITE_ID` (optional strings); `track(event: string, data?: Record<string, string | number>): void` in `src/lib/analytics.ts`.

- [ ] **Step 1:** In `astro.config.mjs` schema add both fields with `envField.string({ context: 'client', access: 'public', optional: true })`.
- [ ] **Step 2:** Implement `track` in `src/lib/analytics.ts`: no-op unless `window.umami?.track` is a function.
- [ ] **Step 3:** In `BaseHead.astro`, import both vars from `astro:env/client` and render `<script defer is:inline src={url} data-website-id={id} />` only when `import.meta.env.PROD` and both are set.
- [ ] **Step 4:** Run `pnpm build` with vars unset: `grep -c umami dist/**/*.html` is 0 and build passes. Rebuild with both set: script tag appears on an index page and a post page.
- [ ] **Step 5:** Commit `feat: add umami script behind env vars`.

### Task 3: Link and interaction events

**Files:** Modify `PostCard.astro`, `FeaturedCard.astro`, `SearchOverlay.astro`, `LangSwitcher.astro`, `Newsletter.astro`; Create `src/scripts/outbound-links.ts`; Modify `src/layouts/BaseLayout.astro`.

**Interfaces:** Consumes `track` from Task 2.

- [ ] **Step 1:** Add `data-umami-event="post-card-click"` with `data-umami-event-slug` and `data-umami-event-lang` to the link in `PostCard.astro`; same for `featured-click` in `FeaturedCard.astro`.
- [ ] **Step 2:** `SearchOverlay.astro`: `search-open` where the overlay opens; `data-umami-event="search-result-click"` plus slug in the template string at line ~79.
- [ ] **Step 3:** `LangSwitcher.astro`: `data-umami-event="lang-switch"` with `data-umami-event-from` and `-to` on each language link.
- [ ] **Step 4:** `Newsletter.astro`: call `track('newsletter-subscribe')` only inside the successful-response branch of the submit handler.
- [ ] **Step 5:** `outbound-links.ts`: one delegated `click` listener on `document` that calls `track('outbound-click', { url })` when the closest anchor's `origin` differs from `location.origin`; import it in `BaseLayout.astro`. Guard against double-binding across `astro:page-load`.
- [ ] **Step 6:** `pnpm build` passes; commit `feat: track interactions with umami events`.

### Task 4: Browser verification

- [ ] **Step 1:** `pnpm build && pnpm preview` with both env vars set. In Chrome DevTools: script loads (200), no console errors, exactly one `<script src*=umami>` after several client-side navigations.
- [ ] **Step 2:** Navigate across 3 pages: network shows one `/api/send` per page. Trigger each event once; confirm each appears in Umami's Events tab (real-time view).
- [ ] **Step 3:** Repeat with a request blocker on the script URL: no console errors.
- [ ] **Step 4:** Verify the failed-newsletter case fires no event.
- [ ] **Step 5:** Run superpowers:verification-before-completion before claiming done. Set the two env vars in the blog's Vercel project only with user go-ahead.

# Umami analytics for thedev-blog — design

Status: approved by user 2026-12-21.

## Intent
Know views, clicks, interactions and unique visitors per post. Open source, simple, no custom backend.

## Goals
- Self-hosted Umami (fork of umami-software/umami) as a **separate Vercel project**, Postgres on **Neon** (pooled connection string). Env: `DATABASE_URL`, `APP_SECRET`. Change default admin login immediately.
- Host on a subdomain (e.g. `stats.thedev-blog.tech`), which also helps with ad-blockers.
- Blog loads the Umami script and sends custom events.

## Non-goals / anti-goals
- No custom `/analytics` page (use Umami's dashboard; optional share-link embed later).
- No custom backend, no analytics code inside the blog repo beyond the script and event hooks.
- Nothing is deployed without the user's explicit say-so.

## Approaches considered
1. **Umami self-hosted on Vercel + Neon (chosen).** OSS, one install tracks many sites, free tiers suffice.
2. Hosted Umami Cloud — not self-hosted; rejected.
3. Custom backend/endpoint — more code to own; rejected by user.

## Blog changes (thedev-blog)
1. `BaseHead.astro`: deferred Umami script, rendered only when `PUBLIC_UMAMI_SCRIPT_URL` and `PUBLIC_UMAMI_WEBSITE_ID` are set and not in dev. Declare both in `astro.config.mjs` env schema as `context: 'client', access: 'public'`.
2. Events (with `lang` and `slug` data where relevant): `post-card-click`, `featured-click`, `search-open`, `search-result-click`, `lang-switch` (from/to), `newsletter-subscribe` (explicit `umami.track` after a successful fetch, not a click attribute), `outbound-click` (one delegated listener).
3. `ClientRouter` SPA navigation: Umami hooks `history.pushState`; verify in a browser that route changes count and the script isn't duplicated.

## Constraints
- Neon free tier is small (~0.5 GB).
- Script URL and website ID are public values.

## Left to the builder
Exact event names/data keys, delegated listener details, and the browser verification procedure.

## Verification
Build passes; in a browser the script loads, pageviews register across client-side navigation, and each event appears in the Umami dashboard.

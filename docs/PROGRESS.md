# Progress

Last updated: 2026-11-27

## Branches and environments

- `master` → released prod, `https://www.aurawatch.org` (the bare domain 308s to www)
- `dev` → dev prod, `https://dev.aurawatch.org` (Vercel branch domain, Preview environment)
- Release = merge `dev` into `master`
- Any host other than `www.aurawatch.org` sends `X-Robots-Tag: noindex` (see `src/hooks.server.ts`)

## Done (on `dev`, not yet released)

- **Home page split**: `src/routes/+page.svelte` 8,202 → 70 lines. Components in `src/lib/components/home/`,
  state and logic in `src/lib/home/`. Compared against the live site element by element in all four
  theme combinations at desktop width: identical. 45 dead CSS rules were dropped.
- **Recommend route split**: `src/routes/api/recommend/+server.ts` 2,198 → 96 lines, one module per
  format in `src/lib/server/recommend/`.
- **LLM provider layer**: `src/lib/server/llm.ts`. Claude is tried first only when `ANTHROPIC_API_KEY`
  is set, Gemini is the fallback. The key is not set anywhere, so the app runs on Gemini as before.
- **Feedback**: `src/routes/api/feedback/+server.ts` forwards to Discord
  (`DISCORD_FEEDBACK_WEBHOOK_URL`, server-only, 5 per 10 min per IP, honeypot).
  Widget: `src/lib/components/FeedbackWidget.svelte`, mounted in the root layout.
- **SEO**: canonical is now the www domain and per page (root layout reads `page.data.seo`);
  24 prerendered landing pages (`/like/[slug]`, `/vibes/[slug]`) plus `/explore`, data in
  `src/lib/landing/pages.ts`; dynamic `/sitemap.xml`; `static/llms.txt`.
- **Glass theme** (default for new visitors): a skin over the Minimal layout, not a third markup.
  State is `ui.glass` in `src/lib/uiTheme.svelte.ts` (key `aurawatch_glass`); glass forces
  `ui.theme = 'minimal'`, picking Minimal/Desktop turns it off. Visitors with a saved theme and no
  glass key keep their theme. `src/app.html` sets `data-glass` before first paint. All styling is in
  `src/lib/styles/glass.css` (every rule under `html[data-glass='on']`, `:not(#g)` beats svelte hashes).
  With glass off, computed styles on home were diffed with the sheet on vs off in all four
  Minimal/Desktop light/dark combos: 0 differences.

## Not verified yet

- A real Discord send from the feedback form (needs the webhook in the Preview environment)
- A live Claude call (no key)
- Home page at mobile width and with results showing was only eyeballed, not diffed
- Glass: SavePickerModal, saved lists, `/lists`, `/list/[slug]`, a live `/room/[slug]` need a
  signed-in session and were only styled by class, not looked at
- Glass: new visitors see the aurora + boot mark until hydration (the SSR desktop markup is hidden)
- Landing page facts worth a glance: runtimes on `movies-under-90-minutes`, years for Ida / Coherence / Shōgun

## Next

1. Look at the signed-in glass screens listed above
2. New features (not yet chosen)
3. Google Search Console: verify the domain and submit `/sitemap.xml`

## Manual setup still needed

- Cloudflare DNS: `CNAME dev → <value Vercel shows for dev.aurawatch.org>`, DNS only
- Vercel env vars for the Preview environment (same keys as Production)
- Discord Developer Portal: add `https://dev.aurawatch.org/auth/callback/discord` to OAuth redirects

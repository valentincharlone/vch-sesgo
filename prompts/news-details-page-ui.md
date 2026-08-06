# News details page UI

## Goal

Build the news details page (`/noticia/[id]`) showing full AI article analysis, adapting the provided reference screenshot's layout/typography/spacing to Sesgo's actual data model. No Supabase wiring yet — same placeholder-data approach as the home page, since scraping/AI analysis don't exist yet. Also do the minimal integration needed for the page to be reachable: `NewsCard` becomes a link to `/noticia/[id]`.

## Skills read

- None of the 4 approved skills (clerk/supabase/oxylabs-web-scraper/ai-sdk) apply — pure UI/routing task, same as `design-system-foundation.md`.

## Existing code inspected

- `lib/supabase/types.ts` — `Article` (title, image_url, published_at, raw_text, source_id, no author/category/region/read-time fields) and `ArticleAnalysis` (summary, sentiment_score/label, bias_score/label, kirchnerista/centro/antikirchnerista_percentage, confidence, framing_notes, loaded_terms, disclaimer, model).
- `components/news-card.tsx`, `components/bias-meter.tsx` — existing reusable pieces; `BiasMeter` already renders the 3-segment bar in `default`/`compact` sizes.
- `components/ui/badge.tsx`, `components/ui/button.tsx` — shadcn primitives already restyled to design tokens. No `Card` primitive exists yet.
- `app/page.tsx` — header and footer markup currently live inline in the page, not extracted into shared components. `SAMPLE_ARTICLES` has no `id` field.
- `design-system.md` — H1/H2/H3 type scale, spacing, colors, shadows already defined; nothing article-detail-specific yet.
- AGENTS.md section 19 requires the details page to show: summary, sentiment, framing percentages, confidence, framing notes, loaded terms, disclaimer. AGENTS.md section 20 (related articles) is explicitly deferred until pgvector is implemented.

## Decisions / assumptions (confirmed with user)

1. **The reference screenshot is from a different product model and gets adapted, not copied 1:1.** The mockup ("Biasly News") is a multi-source news aggregator — it clusters the same story across several outlets (Fox News, CNN, BBC, etc.) and shows how many lean left/center/right. Sesgo analyzes each scraped article individually; there is no cross-publication clustering anywhere in the schema or AGENTS.md. Concretely:
   - **"Source Breakdown" table (list of outlets + their lean) is dropped.** No data backs it. The article's single source is shown in the byline instead.
   - **"Related Stories" section is deferred** to the pgvector prompt (AGENTS.md section 20 explicitly sequences it after AI analysis is working — building it now would mean guessing a query shape that doesn't exist yet).
   - **Newsletter CTA ("Stay Informed. Stay Balanced.") is dropped** — not in AGENTS.md section 1's scope.
   - **Save/Share/overflow-menu icons are dropped** — no bookmark/share backend exists or is scoped; would be dead UI.
2. **Route: `/noticia/[id]`** (Spanish singular, consistent with the home page already saying "Noticias principales").
3. **Placeholder data, same pattern as the home page.** One full sample article + analysis, matching the first home-page sample card ("El Gobierno anunció cambios en el esquema cambiario") so the flow from card → detail is coherent. Marked with the same `// TODO: replace with real Supabase query` convention.
4. **Fields not in the DB schema** (`category`, `region`, `readTimeMinutes`) are kept as placeholder/future-derived props, same precedent as `NewsCard` already set on the home page.
5. **Sentiment is surfaced** (required by AGENTS.md section 19 but absent from the mockup) as a small labeled row next to confidence in the sidebar analysis card.
6. **Shared `SiteHeader`/`SiteFooter` extraction.** Both pages need the identical simple header (logo + tagline, no nav/Subscribe/Login per the earlier decision) and footer (logo + tagline + copyright) — extracting avoids duplicating that markup.
7. **New `components/ui/card.tsx` primitive** for the white/bordered/shadow-sm boxes (bias analysis card, AI summary card) — matches shadcn's card pattern, styled with existing design tokens.
8. **`NewsCard` becomes a `next/link`** wrapping to `/noticia/{id}`, minimal integration so the detail page is reachable; `SAMPLE_ARTICLES` in `app/page.tsx` gets `id: "1" | "2" | "3"`.

## Files likely to change

- `app/noticia/[id]/page.tsx` — new, the details page
- `components/site-header.tsx` — new, extracted from `app/page.tsx`
- `components/site-footer.tsx` — new, extracted from `app/page.tsx`
- `components/ui/card.tsx` — new, minimal card primitive
- `components/news-card.tsx` — wrap in `Link`, add `id` prop
- `app/page.tsx` — use `SiteHeader`/`SiteFooter`, add `id` to `SAMPLE_ARTICLES`

## Implementation requirements

- Reuse `BiasMeter` (`default` size) for the sidebar bias card; do not fork a second bias-bar implementation.
- Sidebar "Bias Analysis" card shows: overall framing label + strongest percentage (e.g. "Centro 50%"), the 3-segment `BiasMeter`, confidence (as a percentage), sentiment (label + score), framing notes, loaded terms (as small badges), and the disclaimer text — covers every field AGENTS.md section 19 requires on this page.
- A compact "Distribución de sesgo" card sits directly under the hero image in the main column (mirrors the mockup's placement) using `BiasMeter` `compact` size, so mobile readers (where the sidebar stacks below the body) see it immediately.
- Body content (`raw_text`) renders as separate `<p>` paragraphs (split on the sample data's paragraph breaks — real articles will already be pre-split by the scraping/validation pipeline per AGENTS.md section 13).
- Layout: two-column on desktop (content ~2/3, sidebar ~1/3) via CSS grid, single column stacked on mobile (sidebar cards render after the body). Reuse the 1280px max-width container from the home page.
- All copy in Spanish (Argentina), per the standing locale rule — including the sample article body, summary, framing notes, and disclaimer text.
- `id` param is read via the route's params (Next.js App Router dynamic segment); with no Supabase yet, any `id` renders the same sample article (no 404 handling needed yet — that arrives with real data wiring).

## Security requirements

- None — pure client-rendered UI, no secrets, no data fetching in this task.

## Visual interpretation (per AGENTS.md section 4)

- **Layout**: same 1280px container/24px margins as the home page. Breadcrumb caption ("Economía · Argentina") above an H1 title (32px bold), then a meta row (source · fecha · tiempo de lectura), then a full-width hero image (rounded-lg), then the compact bias card, then body paragraphs (Body Large, 1.6 line height) in the left/main column. Sidebar stacks two cards: Bias Analysis, then AI Summary.
- **Typography**: Poppins throughout, matching `design-system.md`'s scale — H1 for the title, H4/Caption for card headers and meta text, Body Large for the article text.
- **Spacing/Colors/Shadows/Radius**: identical tokens to the home page (`--color-kirchnerista/centro/antikirchnerista`, `--shadow-sm`, `--radius-lg`, border `#E5E7EB`) — no new tokens introduced.
- **Responsiveness**: grid collapses from 2-column (content + sidebar) to 1-column stacked below `lg:` breakpoint, matching the home page's existing breakpoint choices.

## Acceptance criteria

- `/noticia/1` (or any id) renders: header, breadcrumb, title, meta row, hero image, compact bias card, body paragraphs, sidebar with Bias Analysis card (framing label, percentages, confidence, sentiment, framing notes, loaded terms, disclaimer) and AI Summary card, footer.
- No "Source Breakdown" table, no "Related Stories" section, no newsletter CTA present.
- `NewsCard`s on the home page link to `/noticia/{id}` and navigate correctly.
- Page is responsive (2-column desktop → 1-column mobile).
- `npm run typecheck`, `npm run lint`, and `npm run build` all pass.

## Checks to run

- `npm run typecheck`
- `npm run lint`
- `npm run build`

## Manual test steps (after implementation)

1. `npm run dev`, open `http://localhost:3000`, click any news card.
2. Confirm it navigates to `/noticia/{id}` and renders the full details layout described above.
3. Confirm the Bias Analysis sidebar card shows percentages summing to 100, a confidence value, a sentiment label, framing notes, loaded terms, and the disclaimer.
4. Resize to mobile width and confirm the sidebar stacks below the article body instead of sitting beside it.
5. Confirm there is no source-breakdown table, related-stories grid, or newsletter signup block anywhere on the page.

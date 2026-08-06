# Design system foundation + core UI components

## Goal

Implement the Sesgo design system (`design-system.md`) as the app's Tailwind theme tokens and a set of reusable UI primitives (Button, Chip, BiasMeter, NewsCard), then rebuild the home page shell using them with placeholder data. No Supabase wiring yet — that's a later prompt once real articles exist.

## Skills read

- None of the 4 approved skills (clerk/supabase/oxylabs-web-scraper/ai-sdk) apply to a pure UI/styling task. Per AGENTS.md section 3, Tailwind and shadcn/ui use "existing project patterns, package docs, and `node_modules/next/dist/docs/`" instead.

## Existing code inspected

- `app/layout.tsx` — default create-next-app root layout, loads Geist/Geist Mono via `next/font/google`, generic metadata.
- `app/page.tsx` — default create-next-app boilerplate homepage (Next.js logo, "Deploy Now" links). To be replaced entirely.
- `app/globals.css` — Tailwind v4 CSS-first theme (`@import "tailwindcss"`, `@theme inline` block mapping `--color-background`/`--color-foreground`/fonts). No design tokens beyond background/foreground yet.
- No `components.json` — shadcn/ui is not initialized yet, despite being in the approved tech stack (AGENTS.md section 6).
- `package.json` — no `lucide-react`, `class-variance-authority`, `clsx`, `tailwind-merge`, or shadcn deps yet.
- Confirmed `npx shadcn@latest init --help` works (registry reachable) and supports non-interactive `-d/--defaults` (template=next, preset=base-nova) plus `-y` (skip confirm, default true).

## Decisions / assumptions (confirmed with user)

1. **Bias label mapping**: mockup's "Left/Center/Right" → `kirchnerista` (red `#B42318`) / `centro` (gray `#E5E7EB`) / `antikirchnerista` (blue `#1D4ED8`), keeping the mockup's original color positions. Already recorded in `design-system.md`.
2. **Scope**: design tokens + reusable components only. The home page renders with **placeholder/sample article data defined inline in the page file**, clearly separable from real data — it gets replaced with a real Supabase query in a later prompt once articles exist. This does not violate "UI must display stored data only" (AGENTS.md section 5) because it's a temporary scaffold explicitly called out here, not a shipped data-faking path.
3. **Poppins replaces Geist.** The design system specifies Poppins as the only font family; Geist/Geist Mono get removed from `layout.tsx`.
4. **shadcn/ui gets initialized** (`npx shadcn@latest init -d -y`) since Button is a shadcn primitive and it's in the approved tech stack. Its generated button/badge get restyled to match the design tokens (colors, radius, shadow) rather than left at shadcn defaults.
5. **Icons via `lucide-react`** (shadcn's default icon set; matches the "line style, 2px stroke, rounded caps" spec).

## Files likely to change

- `app/globals.css` — add design tokens to `@theme` (colors, radius scale, shadow scale, spacing already covered by Tailwind's default 4px scale)
- `app/layout.tsx` — swap Geist → Poppins, update `metadata` (title "Sesgo", description from tagline)
- `app/page.tsx` — rebuilt as the home page shell: header, chip/category row, grid of `NewsCard`s using placeholder data
- `components.json` — new, from `shadcn init`
- `components/ui/button.tsx`, `components/ui/badge.tsx` — new, from `shadcn add`, restyled to match design tokens
- `components/bias-meter.tsx` — new
- `components/news-card.tsx` — new
- `lib/utils.ts` — new, from `shadcn init` (the `cn()` helper)
- `package.json` — new deps: `lucide-react`, `class-variance-authority`, `clsx`, `tailwind-merge`, `tailwindcss-animate` (whatever `shadcn init` pulls in)

## Implementation requirements

- Follow `design-system.md` exactly for colors, type scale, spacing, radius, and shadows — define them as Tailwind v4 `@theme` tokens (e.g. `--color-kirchnerista`, `--radius-lg`, `--shadow-md`) so components reference tokens, not raw hex/px values.
- `BiasMeter` component props: `kirchneristaPercentage`, `centroPercentage`, `antikirchneristaPercentage` (numbers 0–100) — renders the 3-segment bar with labels, matching both the full card-example size and a compact variant if the card needs it.
- `NewsCard` component props mirror the future `Article` + `ArticleAnalysis` shape (title, imageUrl, category/region, description, publishedAt/relative time, readTime, bias percentages) so wiring real data later is a drop-in prop change, not a rewrite.
- Button variants: `primary` (black/white), `secondary` (white/black border), `text` (black, blue on hover) — each with default/hover/outline/disabled states per the table in `design-system.md`.
- Chip component: rounded pill, trailing `+` icon, using shadcn `Badge` as the base if it fits, otherwise a small custom component.
- Responsive: home page grid should collapse from the 12-column/1280px desktop grid down to a single column on mobile (standard Tailwind `sm:`/`md:`/`lg:` breakpoints), since AGENTS.md requires "minimal responsive UI."
- Placeholder data in `app/page.tsx` must be visually obvious as sample data (e.g. a `// TODO: replace with real Supabase query once articles exist` comment) — do not present it as if it were live.

## Security requirements

- None — pure client-rendered UI, no secrets, no data fetching in this task.

## Visual interpretation (per AGENTS.md section 4)

- **Layout**: centered container max-width 1280px, 24px side margins, 24px gutter between cards. Header row with logo + tagline. Below it, a horizontal scrollable/wrapping row of category chips. Below that, a responsive card grid (e.g. 3 columns desktop → 2 tablet → 1 mobile).
- **Typography**: Poppins throughout; H1 for a page title if present, H3 for each card's headline, Caption for meta text (category line, timestamps).
- **Spacing**: 24px page margins, 16–24px gaps between major blocks, 4/8px micro-spacing inside components (icon-to-text gaps, etc.), per the 4px base scale.
- **Colors**: white background (`#FFFFFF`), card surfaces white with `#E5E7EB` border, text primary `#0D0D0F`, secondary text `#6B7280`, bias segments per the mapping above.
- **Card component pixel details**: image with rounded-large top corners, small circular info icon overlaid top-right of the image, title clamped to 2 lines, description clamped to 2 lines, mini bias meter, footer row with clock+relative-time and bookmark+read-time icons separated left/right or inline.
- **Responsiveness**: chips row wraps on narrow screens; card grid reflows; font sizes stay fixed per the type scale (no fluid typography specified in the design system).

## Acceptance criteria

- `design-system.md` tokens are reflected 1:1 in `app/globals.css` `@theme` (colors, radii, shadows).
- Home page renders using `NewsCard` + `BiasMeter` + chip row with Poppins typography, matching the visual interpretation above.
- Bias meter shows `kirchnerista`/`centro`/`antikirchnerista` labels and colors, not "Left/Center/Right".
- Page is responsive (verified in browser at desktop and mobile widths).
- `npm run typecheck`, `npm run lint`, and `npm run build` all pass (build included since this touches routes and root layout).

## Checks to run

- `npm run typecheck`
- `npm run lint`
- `npm run build`

## Manual test steps (after implementation)

1. `npm run dev`, open `http://localhost:3000`.
2. Confirm the home page shows the Sesgo header, category chips, and a grid of sample news cards styled per the design system (Poppins font, correct colors/spacing/shadows).
3. Confirm each card's bias meter shows three colored segments labeled Kirchnerista / Centro / Antikirchnerista with percentages summing to 100.
4. Resize the browser to a mobile width and confirm the grid collapses to a single column and chips wrap without overflow.
5. Hover/focus the buttons (if rendered on the page) to confirm hover and disabled states match the design system table.

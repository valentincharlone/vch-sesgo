# Supabase schema setup (Argentina localization)

## Goal

Lay the foundational Supabase schema for Sesgo, localized for Argentina instead of the US-centric left/center/right framing. This is the first implementation task for the project (repo is currently a bare `create-next-app`, no Supabase, no `lib/`, no `prompts/` folder existed before this file). Every later feature (scraping, AI analysis, UI) depends on this schema.

## Skills read

- `.agents/skills/supabase/SKILL.md` — core principles, RLS/security checklist, schema workflow (declarative vs imperative). Project has no `supabase/schemas/` yet, so this task authors a plain `supabase/schema.sql` file to be run manually in the Supabase Dashboard SQL Editor (matches AGENTS.md section 7's stated workflow of running SQL in the Dashboard, not CLI migrations).

## Existing code inspected

- Repo root: only default `create-next-app` output (`app/`, `public/`, configs). No `supabase/`, `lib/`, `.env.example`, or `prompts/` directories exist yet.
- `package.json`: no `supabase-js`, `zod`, `clerk`, or `ai` deps installed yet; scripts are `dev`, `build`, `start`, `lint` — **no `typecheck` script**, though AGENTS.md section 22 requires `npm run typecheck`.
- No `.env.example` exists yet, though AGENTS.md section 21 calls it the canonical env var list.

## Decisions / assumptions (confirm before I implement)

1. **Sources (confirmed by user):** Clarín, La Nación, Página/12, Infobae, Ámbito Financiero, Perfil — using their well-known public homepage domains:
   - Clarín — `https://www.clarin.com`
   - La Nación — `https://www.lanacion.com.ar`
   - Página/12 — `https://www.pagina12.com.ar`
   - Infobae — `https://www.infobae.com`
   - Ámbito Financiero — `https://www.ambito.com`
   - Perfil — `https://www.perfil.com`
   All seeded as `is_active = true`, `parser_strategy = null` (generic homepage extraction until a source proves it needs a custom strategy — that's a later prompt).

2. **Framing categories (confirmed by user):** replace the US `left/center/right` scale with Argentina's dominant political cleavage: **`kirchnerista` / `centro` / `antikirchnerista`**, keeping `mixed` and `unclear` from the original spec for low-confidence/ambiguous cases. This changes:
   - `article_analyses.bias_label` enum: `kirchnerista | centro | antikirchnerista | mixed | unclear`
   - Percentage columns renamed: `left_percentage/center_percentage/right_percentage` → `kirchnerista_percentage/centro_percentage/antikirchnerista_percentage`
   - `bias_score` formula: `(antikirchnerista_percentage − kirchnerista_percentage) / 100` (mirrors the original right−left convention; positive = leans antikirchnerista, negative = leans kirchnerista). **Flag if you'd rather flip the sign.**
   - Per **AGENTS.md section 8, source URLs must never be hardcoded into AGENTS.md** — so AGENTS.md itself will only get the renamed category language (sections 7 & 19), never the actual source list/URLs above. Those live only in `supabase/seed.sql` and the DB.

3. **No DB-level "percentages sum to 100" constraint.** Per section 19 that validation belongs to the AI-output Zod check (a later prompt), not a Postgres CHECK, since exact floating-point sums at the DB layer are brittle.

4. **RLS enabled, no policies.** All 6 tables get `ENABLE ROW LEVEL SECURITY` with no `CREATE POLICY` statements (deny-all for `anon`/`authenticated`). Nothing in this app reads Supabase from the browser — server code always uses the service-role key, which bypasses RLS — so this satisfies the security checklist's "every exposed table needs RLS" without needing real policies yet. If that assumption changes later, policies get added then.

5. **Oxylabs IDs stored as `text`, not integer/bigint.** Per AGENTS.md section 18, `schedule_id` and job `id` are 64-bit values that get corrupted by `JSON.parse`; storing them as `text` end-to-end avoids ever needing to round-trip them through a JS number.

6. **`article_analyses.article_id` is `unique`** (one row per article), since section 19's pending-analysis check relies on a `LEFT JOIN` where "no row" means pending.

## Files likely to change

- `supabase/schema.sql` — new, full schema for `sources`, `articles`, `article_analyses` (without `embedding`, per section 7 — that's added in section 20 later), `logs`, `oxylabs_schedules`, `oxylabs_schedule_runs`
- `supabase/seed.sql` — new, inserts the 6 Argentine sources listed above
- `lib/supabase/types.ts` — new, hand-written TS types matching every table/column, string-literal unions for enum-like fields
- `.env.example` — new, canonical env var list per AGENTS.md section 21 table (values blank/placeholder; most integrations aren't wired yet, this just documents the contract)
- `package.json` — add `"typecheck": "tsc --noEmit"` script so AGENTS.md section 22's required check actually exists
- `AGENTS.md` — update sections 7 and 19 only, to rename the bias field/enum language to the Argentina categories (no source URLs added here, per section 8)

## Implementation requirements

- Follow the shared naming/typing conventions already implied by AGENTS.md (snake_case DB columns, camelCase in TS types where the codebase later maps them — for now `lib/supabase/types.ts` mirrors DB column names 1:1 since no query layer exists yet).
- Use `gen_random_uuid()` (pgcrypto/pgcrypto-free `gen_random_uuid()` is built into Postgres 13+/Supabase) for all primary keys.
- `numeric` (not `float`) for all score/percentage/confidence columns to avoid float rounding surprises.
- `loaded_terms` as `text[]`.
- Every table gets `created_at timestamptz not null default now()`.
- Do not add the `embedding` column or pgvector extension yet — that's explicitly section 20, a later prompt.

## Security requirements

- RLS enabled on all 6 tables (see decision 4).
- No service-role key, Oxylabs, or OpenAI credentials touched in this task — it's schema-only.
- `.env.example` must only contain variable *names* with placeholder/empty values, never real secrets.

## Acceptance criteria

- `supabase/schema.sql` runs cleanly, top to bottom, on a fresh Supabase Postgres database with no errors.
- `supabase/seed.sql` inserts exactly 6 active rows into `sources`.
- `lib/supabase/types.ts` has a type/interface for each of the 6 tables with correct nullability matching the schema.
- `AGENTS.md` sections 7 and 19 reflect `kirchnerista/centro/antikirchnerista/mixed/unclear` and the renamed percentage columns; no source names/URLs added to AGENTS.md.
- `npm run typecheck` and `npm run lint` both pass.

## Checks to run

- `npm run typecheck`
- `npm run lint`
- (`npm run build` skipped — no routes/server modules affected yet)

## Manual test steps (after implementation)

1. In the Supabase Dashboard → SQL Editor, paste and run `supabase/schema.sql`, then `supabase/seed.sql`.
2. Run `select id, name, listing_url, is_active from sources;` — expect 6 rows, all `is_active = true`.
3. Run `select column_name, data_type from information_schema.columns where table_name = 'article_analyses';` — confirm `bias_label`, `kirchnerista_percentage`, `centro_percentage`, `antikirchnerista_percentage` exist and there is no `left_percentage`/`right_percentage`/`embedding`.
4. Copy `.env.example` to `.env.local` and fill in your real Supabase project URL + keys (Clerk/Oxylabs/OpenAI can stay blank for now — nothing in the app uses them yet).
5. Locally run `npm run typecheck` and `npm run lint`, confirm both pass.

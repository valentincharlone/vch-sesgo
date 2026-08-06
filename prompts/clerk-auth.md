# Clerk authentication

## Goal

Add Clerk authentication to Sesgo: install and configure the Clerk Next.js SDK, wrap the app in `ClerkProvider`, add a `proxy.ts` (Next.js 16 file convention) running `clerkMiddleware`, dedicated sign-in/sign-up pages, and a sign-in/UserButton control in the site header. No page or API route is gated behind auth in this pass — public-first strategy, `auth.protect()` is not called anywhere yet. This only adds the ability to sign in/sign up and see auth state; it does not restrict any existing content.

## Skills read

- `.agents/skills/clerk/SKILL.md` (router)
- `clerk-setup` (framework detection, provisioning, shadcn theme)
- `clerk-nextjs-patterns` (server vs client auth, `references/middleware-strategies.md`)

## Existing code inspected

- `package.json` — Next.js 16.3.0, React 19.2.8, no `@clerk/nextjs` installed yet, shadcn/ui already set up (`components.json`, style `base-nova`, `shadcn/tailwind.css` imported in `app/globals.css`).
- `.env.local` — already has `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` (dev instance), missing the four sign-in/up URL vars.
- `.env.example` — already lists `NEXT_PUBLIC_CLERK_SIGN_IN_URL`, `NEXT_PUBLIC_CLERK_SIGN_UP_URL`, `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL`, `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL` — confirms dedicated routes (not modal-only) are the intended pattern.
- `app/layout.tsx` — root layout, `<html><body>` structure, Poppins font, no providers yet.
- `app/page.tsx`, `app/noticia/[id]/page.tsx` — public content pages, use `SiteHeader` / `SiteFooter`, sample data only (unrelated to this task).
- `components/site-header.tsx` — simple header, logo + tagline, no nav/actions row yet.
- `next.config.ts` — minimal, only `images.remotePatterns`.
- `node_modules/next/dist/docs/.../file-conventions/proxy.md` and `middleware.md` — **Next.js 16 renamed `middleware.ts` to `proxy.ts`** (`middleware` file convention is deprecated). Same code, export named `proxy` (or `default`) instead of `middleware`. Clerk's `clerkMiddleware()` helper itself is unchanged — it's just re-exported from a `proxy.ts` file instead of `middleware.ts`.
- `app/globals.css` — Tailwind v4, `@theme inline` design tokens, `shadcn/tailwind.css` already imported.

## Decisions / assumptions (confirmed with user)

- **No routes are protected in this pass.** Home (`/`) and article detail (`/noticia/[id]`) stay fully public. `proxy.ts` runs `clerkMiddleware()` with no `auth.protect()` calls — it only makes auth state available to the app.
- Dedicated sign-in/sign-up pages at `/sign-in` and `/sign-up` (catch-all routes), matching the URL env vars already declared in `.env.example`.
- Header gets a `SignedIn`/`SignedOut` control: `UserButton` when signed in, a "Iniciar sesión" link/button to `/sign-in` when signed out. Kept minimal, no dropdown/nav menu beyond Clerk's own `UserButton`.
- Apply the shadcn appearance theme (`@clerk/ui/themes/shadcn`) since `components.json` confirms shadcn/ui is in use, so Clerk's hosted components match the app's existing design tokens.
- Package: `@clerk/nextjs` current major (SDK v7+, per the `clerk` skill's default-to-current rule since no version is pinned yet).
- This task does not touch Supabase, Oxylabs, or AI analysis code — those layers stay untouched (architecture separation, AGENTS.md section 5).

## Files likely to change

- `package.json` / `package-lock.json` — add `@clerk/nextjs`, `@clerk/ui`
- `app/layout.tsx` — wrap `<body>` contents in `<ClerkProvider>`
- `app/globals.css` — import `@clerk/ui/themes/shadcn.css`
- `proxy.ts` (new, project root) — `clerkMiddleware()` + matcher config, no protection logic
- `app/sign-in/[[...sign-in]]/page.tsx` (new) — `<SignIn />`
- `app/sign-up/[[...sign-up]]/page.tsx` (new) — `<SignUp />`
- `components/site-header.tsx` — add `SignedIn`/`SignedOut` + `UserButton` control
- `.env.local` — add the four sign-in/up URL vars (values already declared in `.env.example`)
- `.env.example` — no field changes needed, already correct; verify it stays in sync

## Implementation requirements

1. `npm install @clerk/nextjs @clerk/ui`.
2. `app/layout.tsx`: import `ClerkProvider` from `@clerk/nextjs`, wrap the existing `<body>` children (keep `ClerkProvider` **inside** `<body>`, not wrapping `<html>` — required for the current SDK).
3. `app/globals.css`: add `@import '@clerk/ui/themes/shadcn.css';` alongside the existing `shadcn/tailwind.css` import; pass `appearance={{ theme: shadcn }}` (from `@clerk/ui/themes`) to `ClerkProvider`.
4. Create `proxy.ts` at the project root (sibling to `app/`):
   ```ts
   import { clerkMiddleware } from '@clerk/nextjs/server'

   export default clerkMiddleware()

   export const config = {
     matcher: [
       '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
       '/(api|trpc)(.*)',
     ],
   }
   ```
   No `auth.protect()` calls — this pass only activates Clerk's request context.
5. Create `app/sign-in/[[...sign-in]]/page.tsx` and `app/sign-up/[[...sign-up]]/page.tsx` rendering Clerk's `<SignIn />` / `<SignUp />` centered on the page, consistent with existing page padding/max-width conventions (`max-w-[1280px]`, `SiteHeader`/`SiteFooter` wrapper).
6. Update `components/site-header.tsx`: add a right-aligned row with `SignedOut` → link/button to `/sign-in` ("Iniciar sesión", styled with existing `Badge`/button primitives) and `SignedIn` → `<UserButton />`. Keep the header layout otherwise unchanged.
7. Add to `.env.local`:
   ```
   NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
   NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
   NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/
   NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/
   ```
8. Do not add `auth.protect()`, route matchers for protected pages, or any gating logic — out of scope for this pass per user decision.
9. Do not touch API routes, Supabase, Oxylabs, or AI analysis code.

## Security requirements

- `CLERK_SECRET_KEY` stays server-only; never imported into a Client Component.
- Only `NEXT_PUBLIC_CLERK_*` vars are used in client code, per AGENTS.md section 21's environment variable table.
- `proxy.ts` must not introduce any bypass of the existing `x-sesgo-admin-secret` checks on action routes — it runs before those routes but performs no auth decisions on them in this pass.

## Acceptance criteria

- App builds and runs with Clerk installed; no console errors from `ClerkProvider` or `proxy.ts`.
- `/` and `/noticia/[id]` remain fully accessible without signing in.
- `/sign-in` and `/sign-up` render Clerk's hosted forms styled with the shadcn theme.
- Header shows a sign-in control when signed out and `UserButton` when signed in.
- Signing in/out visibly updates the header without a full page reload issue.
- `typecheck` and `lint` pass.

## Checks to run

- `npm run typecheck`
- `npm run lint`
- `npm run build` (routes and root-level `proxy.ts` changed, so build is warranted per AGENTS.md section 22)

## Manual test steps

1. `npm run dev`.
2. Visit `http://localhost:3000/` — page loads normally, "Iniciar sesión" control visible in the header, no redirect.
3. Click the sign-in control (or visit `http://localhost:3000/sign-in` directly) — Clerk's sign-in form renders with the shadcn theme.
4. Sign up for a new test account (or sign in with an existing one) — after completing the flow, you're redirected back to `/` and the header now shows `UserButton` instead of the sign-in control.
5. Click `UserButton` → sign out — header reverts to the signed-out state.
6. Visit `http://localhost:3000/noticia/1` while signed out — page loads normally (unprotected).

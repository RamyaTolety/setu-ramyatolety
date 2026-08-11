# Setu (working name, placeholder)

*Setu* is Hindi for "bridge." The name is not finalized. Pick whatever you like.

A pilot prototype for the Hult Cohort Developer Program, Phase 2 "Venture." It targets the
scarcity trap that rural and informal-economy households in India fall into: a small shock (a sick
cow, a slow work week) forces a high-interest informal loan, and that loan spirals into a debt
trap. This app demos four simulated product lines aimed at softening that shock instead.

**This is a one-week exploratory prototype, not a finished product.** It is intentionally
lean: a calculator or flow for each product line, backed by real auth and a real database, with
no payment rails.

## Critical constraints (read this)

- **Not a licensed lender or insurer.** Real consumer lending in India requires RBI or NBFC
  registration, or an LSP partnership with a licensed NBFC (RBI's September 2022 digital lending
  guidelines). This app does not claim to be licensed anywhere in its UI or copy.
- **No real money moves.** Every loan, premium, payout, and savings balance is a mock number
  computed in `src/lib/calculations.ts` and persisted to Firestore. There is no payment
  processor integration of any kind.
- **No fabricated user data.** Analytics counts, testimonials, and reviews are not seeded
  anywhere in this codebase. The self-hosted analytics collection (`analytics_pageviews`)
  starts empty and only grows from real visits.

## The four product lines

1. **Small emergency loans** (`/loans`): sized to a stated daily income, roughly 10 times that
   income and capped at $10, with a low flat one-time fee (3%) instead of daily-compounding
   informal rates. Produces a real repayment schedule you can simulate paying off.
2. **Shock micro-insurance** (`/insurance`): quotes for two shock types (sick or lost livestock,
   lost work hours), with a "file a claim" flow that computes and logs a simulated payout.
3. **Fee to savings loans** (`/savings`): a higher-fee loan (8%) where the entire fee is
   deposited into a savings ledger under the borrower's name at the moment the loan issues, so
   the "cost" becomes an asset rather than pure loss. `/savings` shows the running balance.
4. **Harvest lump sum to monthly stipend** (`/stipend`): converts a one-time payout into an
   even monthly schedule, plus a small illustrative holding bonus, with a month-by-month
   "simulate disbursement" control.

All four write to Firestore under `users/{uid}/...` and are visible on `/dashboard`.

## Architecture

- **Framework:** Next.js 16 (App Router), TypeScript, and Tailwind CSS v4, the same stack as this
  workspace's sibling apps (`pm-ramyatolety`, `atelier-ramyatolety`).
- **Auth:** Firebase Authentication, email and password, client-side (`firebase/auth`), following
  `pm-ramyatolety`'s pattern. A "Try it as a guest" button signs into a shared demo account so
  reviewers don't need to create one. There is no Ludwitt OAuth integration in this app.
  That was deliberately descoped in favor of self-hosted analytics (see below).
- **Data:** Firestore, client SDK, read and written directly from the browser under
  `users/{uid}/loans`, `.../insurancePolicies`, `.../savingsEntries`, and `.../stipendPlans`.
  `firestore.rules` scopes every read and write to `request.auth.uid == uid`.
- **Business logic:** `src/lib/calculations.ts` is a pure, dependency-free module with the mock
  loan, insurance, savings, and stipend math, independent of Firestore or React so it's easy to
  read or extend without touching UI code.
- **Metrics and external-user counting:** instead of the Ludwitt platform launcher, this app uses
  a small **self-hosted, first-party analytics logger** (`src/lib/analytics.ts` and
  `src/components/AnalyticsBeacon.tsx`). Every page load writes a document (path, referrer,
  visitor id, and the five UTM fields, plus a timestamp) straight to this app's own Firestore
  project. There is no third-party script and no external account to create. A
  `/admin/analytics` page (gated to the app owner's email) aggregates real pageviews, unique
  device ids, and UTM breakdowns. This satisfies the cohort's "self-hosted analytics with UTM
  tracking" accepted metrics path as an alternative to the Ludwitt platform. Promote links with
  UTM query parameters to get attribution.
- **Hosting:** Vercel.

## Local setup

```bash
npm install
cp .env.local.example .env.local
# then fill in the Firebase web config
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Firebase project

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com).
2. Enable **Authentication, Email and Password**.
3. Enable **Firestore Database** (production mode).
4. Deploy `firestore.rules` (`firebase deploy --only firestore:rules`, after running
   `firebase login` and `firebase use --add`).
5. Copy the web app config into `.env.local` (see `.env.local.example` for the six keys).

## Deployment

```bash
vercel link
vercel env add NEXT_PUBLIC_FIREBASE_API_KEY production
# repeat for the other five NEXT_PUBLIC_FIREBASE_* keys
vercel --prod
```

## Known limitations

- **No Ludwitt integration.** Per an explicit scope decision partway through this build, this
  app does not use Ludwitt OAuth or the Ludwitt events and metrics API. External-user counting
  instead relies on the self-hosted analytics logger described above. That has not been
  cross-checked against the cohort's official pass-gate process, so confirm with course staff
  that self-hosted analytics with UTM tracking is an accepted substitute before relying on it.
- **Analytics reads require a signed-in owner account**, but there is no Firebase Admin SDK or
  service account wired into this project, so the `/admin/analytics` page reads directly from
  the client SDK, gated only by `firestore.rules`' check on `request.auth.token.email`. That's
  adequate for a one-week pilot but weaker than a server-side-only admin view.
- **No shared or collaborative data model.** Every user's loans, policies, savings, and stipend
  plans are private to their own `uid`. There's no household or agent-assisted-signup flow,
  which a real rural fintech product would likely need.
- **Self-reported daily income, unverified.** There is no KYC, income verification, or fraud
  control of any kind. This is explicitly out of scope for a demo.
- **The guest account is shared**, not a private sandbox. Multiple demo visitors using "Try it as
  a guest" see and can modify the same data.
- **No automated tests.** Given the one-week scope, verification was manual (`npm run build`
  plus click-through), not unit or integration tests.
- **The mock interest, premium, and payout math is illustrative**, not actuarially or
  regulatorily derived. It exists to demonstrate the product shape, not to price a real product.

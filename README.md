## Chatrist – Social Media Automation Platform

This repository contains the Chatrist dashboard, a modern UI for managing Instagram & Facebook DM/comment automations. It is built with **Next.js 14 (App Router) + TypeScript + TailwindCSS 4** and wired conceptually to **Supabase** (Auth + Postgres + Realtime) and **Meta** integrations through Edge Functions.

### Architecture Overview

- `src/app/(dashboard)` – Protected routes that share the sidebar/top-bar dashboard layout.
- `src/app/auth` – Public auth pages with Supabase login + callback handling.
- `src/components` – Reusable UI (cards, buttons, nav), dashboard chrome, automation builder, auth form, settings nav.
- `src/lib/mock-data.ts` – Mocked Supabase entities (workspaces, flows, conversations, etc.) used to paint the UI.
- `src/lib/data-service.ts` – Async helpers that simulate database queries and format timestamps.
- `src/lib/supabase` – Browser/server helpers for Supabase clients.
- `src/app/api/flows/toggle` – Example Route Handler showing how to proxy thin actions to Edge Functions.

### Implemented Routes

- `/auth/login`, `/auth/callback`
- `/` dashboard, `/onboarding/connect`
- `/workspaces`, `/workspaces/[workspaceId]`, `/workspaces/new`
- `/automations`, `/automations/new`, `/automations/[flowId]`
- `/contacts`, `/conversations`
- `/settings/profile`, `/settings/integrations`, `/settings/billing`

Each page is built with Tailwind utility classes, responsive cards/tables, and references to Supabase entities or Meta Edge Functions so the UI is ready for wiring.

### Environment Variables

Copy `.env.example` → `.env.local` and fill in:

```
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="public-anon-key"
APP_BASE_URL="http://localhost:3000"
META_APP_ID=""
META_APP_SECRET=""
META_WEBHOOK_VERIFY_TOKEN=""
```

### Development

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` for the dashboard or `/auth/login` for the Supabase auth flow. Adjust the mock data in `src/lib/mock-data.ts` to visualize different scenarios.

### Next Steps

- Replace mocked data/service helpers with real Supabase queries (via RLS-protected RPCs or `@supabase/supabase-js`).
- Implement Supabase Edge Functions: `meta-webhook`, `start-meta-oauth`, `complete-meta-oauth`, and `execute-flow`.
- Wire Supabase Realtime subscriptions for `/conversations` and `/automations/[flowId]`.
- Hook OAuth + billing flows to production services (Meta, Stripe, LemonSqueezy, etc.).

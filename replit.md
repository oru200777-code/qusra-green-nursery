# مشتل قصرة الخضراء — Plant Nursery Web App

A mobile-first Arabic plant nursery web app for "Qasra Al-Khadra Nursery" with a public customer storefront and a secret admin panel.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/nursery run dev` — run the frontend (port 23555)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind CSS, RTL Arabic (Cairo font), Framer Motion
- API: Express 5 + Multer (50 MB image uploads)
- DB: PostgreSQL + Drizzle ORM (tables: plants, categories, settings)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- DB schema: `lib/db/src/schema/plants.ts`
- OpenAPI spec: `lib/api-spec/openapi.yaml`
- API routes: `artifacts/api-server/src/routes/`
- Frontend pages: `artifacts/nursery/src/pages/`
- Frontend components: `artifacts/nursery/src/components/`
- Uploaded images: `artifacts/api-server/uploads/`
- Logo: `artifacts/nursery/public/logo.png`

## Architecture decisions

- Image uploads bypass Orval codegen (multipart/form-data) — handled by Multer at `POST /api/plants/:id/image` with 50 MB limit
- Express body parser also set to 50 MB (`express.json({ limit: "50mb" })`)
- Admin password is stored in the `settings` table, never returned in API responses
- Settings row is auto-created on first GET if none exists
- Uploaded images served statically at `/api/uploads/`

## Product

- **Customer view**: RTL Arabic storefront with search, category tabs (الكل / ورود / أشجار / نباتات داخلية / نباتات خارجية / عروض), plant cards with WhatsApp order flow, plant detail modals, promotion banner, bottom navbar
- **Admin panel**: Hidden key icon in footer → PIN modal → tabbed dashboard (plants CRUD with 50 MB image upload, categories, settings)
- **Settings**: nursery name, show/hide prices toggle, phone, WhatsApp, email, hours, address, Google Maps, Instagram, Facebook

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After any OpenAPI spec change, run codegen before touching frontend — `pnpm --filter @workspace/api-spec run codegen`
- Never add multipart/form-data endpoints to the OpenAPI spec — Orval generates `File`/`Blob` types that fail server-side TS compilation; handle uploads directly in Express with Multer
- Image upload endpoint (`POST /api/plants/:id/image`) is not in the generated hooks — call it with raw `fetch()` from the frontend
- Default admin password is empty string `""`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details

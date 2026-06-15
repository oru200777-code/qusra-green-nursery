---
name: Multer + Orval multipart incompatibility
description: Adding multipart/form-data endpoints to the OpenAPI spec causes Orval to emit File/Blob types that fail server-side TypeScript compilation.
---

## The Rule

Never define `multipart/form-data` endpoints in `lib/api-spec/openapi.yaml`. Handle file uploads directly in Express with Multer — do not put them in the spec.

**Why:** Orval generates `zod.instanceof(File)` and `image: Blob` in the server-side Zod output. The server tsconfig does not include DOM lib types, so `File` and `Blob` are undefined, and `pnpm run typecheck:libs` fails with TS2304. The failure looks like a codegen error but is actually a downstream typecheck error.

**How to apply:**
- For any route that accepts image uploads (or any multipart body), write the Express route manually in `artifacts/api-server/src/routes/` using `multer`.
- Configure `multer` with `storage: multer.diskStorage(...)` and `limits: { fileSize: 50 * 1024 * 1024 }` for 50 MB uploads.
- On the frontend, call the upload endpoint with raw `fetch()` using a `FormData` body — there will be no generated hook for it.
- After upload, manually invalidate the relevant query using `queryClient.invalidateQueries(...)`.
- Set `express.json({ limit: "50mb" })` and `express.urlencoded({ extended: true, limit: "50mb" })` in `app.ts` to match.

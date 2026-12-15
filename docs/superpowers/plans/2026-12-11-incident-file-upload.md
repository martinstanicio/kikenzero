# Incident Form File Upload & Classification Layout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the incident form's attachment `MultiCombobox` with `@reui/c-file-upload-6`, move classifications to `"Detalles operativos y clasificación técnica"`, and back file uploads/downloads/cleanup with local `uploads/` storage and `/api/archivos` endpoints.

**Architecture:** Pending file additions and removals stay in React state until form submission. On submit, pending files are uploaded to `POST /api/archivos` (written to `uploads/` and `File` table), `createIncident`/`updateIncident` persists the version links, and `updateIncident` hard-deletes any unlinked `File` records (from DB and disk) only when zero `IncidentVersion`, `ActionVersion`, or `ActionState` references remain.

**Tech Stack:** Next.js App Router (Route Handlers + Server Actions), Prisma 7 (SQL Server), React 19, `@reui/c-file-upload-6`, shadcn/ui (`base-vega`), `@shadcn/lint` (`oxlint`), Vitest.

**Spec:** [2026-12-11-incident-file-upload-design.md](file:///c:/Users/user/Documents/kikenzero/docs/superpowers/specs/2026-12-11-incident-file-upload-design.md)

## Global Constraints

- Always leave a blank line before `return` statements, unless the `return` statement is the only statement in the block.
- Run `npm run check` (`oxlint && oxfmt --check && tsc --noEmit`) after codebase changes until zero errors or warnings remain.
- Run `npm run prisma:validate` and `npm run prisma:format` after Prisma schema changes (and `npm run prisma:typegen` to regenerate `src/generated/prisma`).
- Follow `@shadcn/lint` rules in `.oxlintrc.json` (no arbitrary values, no inline styles, no raw colors, no restyling components outside their contracts).
- Add `@shadcn/lint` contracts to `.oxlintrc.json` for any newly installed UI components.

## Review Focus

- Path traversal or unsafe filename on upload/download (`/api/archivos` and `/api/archivos/[id]`): resolve paths inside `path.resolve(process.cwd(), "uploads")` and reject paths escaping it.
- Unauthenticated or unauthorized access to `/api/archivos` or `/api/archivos/[id]`: return 401/403 instead of serving files or accepting uploads.
- Deleting a `File` that is still referenced by an older `IncidentVersion`, `ActionVersion`, or `ActionState`: never delete if any relation count > 0.
- Partial failure on form submit: if `POST /api/archivos` succeeds but `createIncident` or `updateIncident` fails, clean up the newly uploaded unlinked files so no orphans remain.
- Non-existent file on disk when downloading or deleting: handle `ENOENT` gracefully (404 on download, ignore missing file on disk cleanup).

---

### Task 1: Remove `deletedAt` and `deletedBy` from `File` in Prisma & Update Existing Queries

**Files:**

- Modify: `prisma/schema.prisma` (`model Employee` and `model File`)
- Modify: `src/modules/file/actions/read.ts`
- Modify: `src/modules/action/util.ts`

**Interfaces:**

- Produces: Updated `File` Prisma model without `deletedAt`, `deletedBy`, `deleter`.

- [ ] **Step 1: Update `prisma/schema.prisma`**

Remove `deletedAt`, `deletedBy`, `deleter` from `model File` and `deletedFiles` from `model Employee`.

- [ ] **Step 2: Validate, format, and regenerate Prisma client**

Run: `npm run prisma:format; npm run prisma:validate; npm run prisma:typegen`
Expected: Schema valid, client regenerated in `src/generated/prisma`.

- [ ] **Step 3: Remove `deletedAt: null` filters in `src/modules/file/actions/read.ts` and `src/modules/action/util.ts`**

Remove `where: { deletedAt: null }` in `getFiles`, `where: { id, deletedAt: null }` -> `where: { id }` in `getFile`, and `deletedAt: null` in `src/modules/action/util.ts`.

- [ ] **Step 4: Run `npm run test` and `npm run check`**

Run: `npm run test; npm run check`
Expected: All existing tests and checks pass.

---

### Task 2: Local File Storage Helper & `/api/archivos` + `/api/archivos/[id]` Endpoints

**Files:**

- Modify: `.gitignore` (add `/uploads/`)
- Create: `src/modules/file/storage.ts`
- Create: `src/app/api/archivos/route.ts`
- Create: `src/app/api/archivos/[id]/route.ts`
- Test: `tests/modules/file/storage.test.ts`
- Test: `tests/app/api/archivos.test.ts`

**Interfaces:**

- Produces:
  - `saveUploadedFile(file: globalThis.File): Promise<{ path: string; name: string; mimeType: string | null }>` in `src/modules/file/storage.ts`
  - `readStoredFile(relativePath: string): Promise<Buffer>` in `src/modules/file/storage.ts`
  - `deleteStoredFile(relativePath: string): Promise<void>` in `src/modules/file/storage.ts`
  - `deleteFileIfUnreferenced(fileId: number, db?: PrismaClientOrTx): Promise<boolean>` in `src/modules/file/storage.ts`
  - `POST /api/archivos` returning `{ success: true, data: File[] }` (status 201)
  - `GET /api/archivos/[id]` returning binary stream with `Content-Type` and `Content-Disposition: attachment`
  - `DELETE /api/archivos/[id]` returning `{ success: true }` (used for rollback cleanup if incident save fails)

- [ ] **Step 1: Add `/uploads/` to `.gitignore`**

Append `/uploads/` to `.gitignore`.

- [ ] **Step 2: Write failing unit tests in `tests/modules/file/storage.test.ts`**

Test `saveUploadedFile`, `readStoredFile` (including path traversal rejection), `deleteStoredFile` (ignoring `ENOENT`), and `deleteFileIfUnreferenced` (deletes only when `incidentVersions`, `actionVersions`, `actionStates` counts are all `0`; skips when any count > 0).

- [ ] **Step 3: Run vitest to verify tests fail**

Run: `npx vitest run tests/modules/file/storage.test.ts`
Expected: FAIL (module not found).

- [ ] **Step 4: Implement `src/modules/file/storage.ts`**

Implement `UPLOADS_DIR = path.resolve(process.cwd(), "uploads")`, safe path resolution (`resolveUploadPath`), `saveUploadedFile`, `readStoredFile`, `deleteStoredFile`, and `deleteFileIfUnreferenced`.

- [ ] **Step 5: Run vitest to verify `storage.test.ts` passes**

Run: `npx vitest run tests/modules/file/storage.test.ts`
Expected: PASS.

- [ ] **Step 6: Write failing route tests in `tests/app/api/archivos.test.ts`**

Test:

- `POST /api/archivos`: rejects unauthorized (403) / unauthenticated, rejects missing files (400), saves valid `FormData` files and creates `File` records (201).
- `GET /api/archivos/[id]`: rejects unauthorized (403), returns 404 when `File` not in DB or missing on disk, returns 200 with `Content-Disposition: attachment` and file bytes.
- `DELETE /api/archivos/[id]`: rejects unauthorized (403), calls `deleteFileIfUnreferenced`.

- [ ] **Step 7: Implement `src/app/api/archivos/route.ts` and `src/app/api/archivos/[id]/route.ts`**

Use `getCurrentSession` / `hasAnyPermissions` / `hasPermissions` from `@/auth` and `@/lib/permissions` (note: in API routes return `NextResponse.json(..., { status: 401 | 403 | 400 | 404 })` instead of Next.js `forbidden()`/`redirect()` where appropriate, or check how `hasPermissions` behaves when unauthenticated).

- [ ] **Step 8: Run vitest & `npm run check`**

Run: `npx vitest run tests/app/api/archivos.test.ts; npm run check`
Expected: PASS and zero check errors.

---

### Task 3: Cleanup Unlinked Files on `updateIncident`

**Files:**

- Modify: `src/modules/incident/actions/update.ts`
- Test: `tests/modules/incident/actions.test.ts`

**Interfaces:**

- Consumes: `deleteFileIfUnreferenced(fileId, tx)` from `src/modules/file/storage.ts`

- [ ] **Step 1: Write failing test in `tests/modules/incident/actions.test.ts`**

Add test verifying that when `updateIncident` removes an attachment ID from `attachmentsIds`, `deleteFileIfUnreferenced` is called for each removed attachment ID after creating the new `IncidentVersion` (and not called for retained IDs).

- [ ] **Step 2: Run vitest to verify the new test fails**

Run: `npx vitest run tests/modules/incident/actions.test.ts`
Expected: FAIL.

- [ ] **Step 3: Update `src/modules/incident/actions/update.ts`**

Compute `removedAttachmentIds` (`latestVersion.attachments.map(a => a.id).filter(id => !attachmentsIds.includes(id))`) and call `deleteFileIfUnreferenced(fileId, tx)` (or after transaction commits for disk deletion safety) for each removed ID.

- [ ] **Step 4: Run vitest & `npm run check`**

Run: `npx vitest run tests/modules/incident/actions.test.ts; npm run check`
Expected: PASS and zero check errors.

---

### Task 4: Install `@reui/c-file-upload-6` and Add `@shadcn/lint` Rules

**Files:**

- Create/Modify: `src/components/reui/...` and `src/components/ui/...` (via `npx shadcn@latest add @reui/c-file-upload-6 --yes`)
- Modify: `.oxlintrc.json`

- [ ] **Step 1: Install `@reui/c-file-upload-6` using shadcn CLI (outside sandbox for network)**

Run: `npx shadcn@latest add @reui/c-file-upload-6 --yes`
Expected: Installs `c-file-upload-6` (and dependencies such as `table`, `alert`, `use-file-upload`, etc.).

- [ ] **Step 2: Inspect installed files and swap any non-tabler icons to `@tabler/icons-react` if needed**

Read installed files, ensure they use `@tabler/icons-react` (per `components.json` `iconLibrary: "tabler"`), `@/` aliases, and match project conventions.

- [ ] **Step 3: Add `@shadcn/lint` contracts to `.oxlintrc.json` for newly added UI components**

Add contracts (e.g. `Alert`, `AlertTitle`, `AlertDescription`, `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableHead`, `TableCell`, etc.) matching the existing contract style in `.oxlintrc.json`.

- [ ] **Step 4: Run `npm run check`**

Run: `npm run check`
Expected: Zero errors or warnings.

---

### Task 5: Build `IncidentFileUpload` Component & Update `IncidentForm`

**Files:**

- Create: `src/components/incident/incident-file-upload.tsx`
- Modify: `src/components/incident/incident-form.tsx`

**Interfaces:**

- Produces: `IncidentFileUpload` component accepting:
  - `existingFiles: FileRecord[]` (files currently retained from `incident.attachments`)
  - `pendingFiles: globalThis.File[]` (new files queued for upload on submit)
  - `onAddFiles: (files: globalThis.File[]) => void`
  - `onRemoveExistingFile: (fileId: number) => void`
  - `onRemovePendingFile: (index: number) => void`
  - `disabled?: boolean`

- [ ] **Step 1: Create `src/components/incident/incident-file-upload.tsx` adapting `@reui/c-file-upload-6`**

Render:

- Drag-and-drop upload area (from `c-file-upload-6` / `useFileUpload`) that calls `onAddFiles` without uploading immediately.
- Table listing both `existingFiles` (downloadable via `<a href="/api/archivos/${file.id}" download={file.name}>` + remove button calling `onRemoveExistingFile`) and `pendingFiles` (with "Pendiente" badge, local blob download or disabled download, and remove button calling `onRemovePendingFile`).
- Keep all ReUI / shadcn lint rules compliant.

- [ ] **Step 2: Update `src/components/incident/incident-form.tsx`**

- Remove unused `Attachment*` and `IconFile` imports if no longer used.
- Track `pendingFiles: globalThis.File[]` state and derive `existingFiles` from `data.files` filtered by `formData.attachmentsIds`.
- Move `classificationsIds` `Field` with `className="md:col-span-2"` to be the **first** item inside `"Detalles operativos y clasificación técnica"`.
- Remove `"Clasificaciones y archivos adjuntos"` card.
- Add a new `<Card>` titled `"Archivos adjuntos"` containing `<IncidentFileUpload ... />` inside `<Field data-invalid={!!errors.attachmentsIds}>`.
- On submit (both create and confirm update):
  1. If `pendingFiles.length > 0`, upload them via `POST /api/archivos` (`FormData`), collect new IDs, and pass `attachmentsIds: [...formData.attachmentsIds, ...uploadedIds]` to `createIncident` / `updateIncident`.
  2. If `createIncident` or `updateIncident` fails after uploading, call `DELETE /api/archivos/${id}` for each newly uploaded ID.

- [ ] **Step 3: Run `npm run check` and `npm run test`**

Run: `npm run check; npm run test`
Expected: Zero errors or warnings, all tests pass.

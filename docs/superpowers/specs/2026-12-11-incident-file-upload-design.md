# Incident Form File Upload & Classification Layout Design

**Date:** 2026-12-11
**Status:** Approved

## Intent & Why

Replace the attachment `MultiCombobox` in the incident form with `@reui/c-file-upload-6` (drag-and-drop upload zone + table with download and remove actions) so users can upload, download, and unlink/delete files directly within the incident workflow, while moving classifications into the technical classification card and giving attachments their own card.

## Scope & Decisions

- **Scope:** Incident form (`src/components/incident/incident-form.tsx`) and supporting file storage, DB schema, API routes, and incident update cleanup. Action form is deferred to a later change.
- **Prisma `File` model:** Remove `deletedAt`, `deletedBy`, `deleter` relation, and `Employee.deletedFiles` inverse relation (hard-delete only when unreferenced). Update queries filtering on `deletedAt: null` (`src/modules/file/actions/read.ts`, `src/modules/action/util.ts`).
- **Storage & API (`/api/archivos`):**
  - Store uploaded files locally in `uploads/` (gitignored).
  - `POST /api/archivos`: authenticated (`incident: ["create"]` or `incident: ["update"]`), accepts `FormData` (`files`), saves each file with a unique filename in `uploads/`, creates `File` records in Prisma, and returns the created `File[]`.
  - `GET /api/archivos/[id]`: authenticated (`file: ["read"]`), reads the file from `uploads/` and serves it with `Content-Type` and `Content-Disposition: attachment`.
  - `DELETE /api/archivos/[id]` (or cleanup helper): deletes a `File` record and its physical file from `uploads/` **only** if it has zero links in `IncidentVersion`, `ActionVersion`, and `ActionState` (used as rollback cleanup if form submission fails after upload).
- **Deferred Mutations on Form Save:**
  - Selecting/dropping new files or removing existing files in the UI only updates local form state.
  - On submit (`Guardar incidente` / `Confirmar modificaciones`), pending `File` objects are uploaded via `POST /api/archivos` first; their returned IDs are merged with remaining existing `attachmentsIds` and passed to `createIncident` / `updateIncident`.
  - If `createIncident` / `updateIncident` fails, newly uploaded unlinked files are cleaned up.
  - Inside `updateIncident`, after creating the new `IncidentVersion`, any previously linked `File` IDs removed from `attachmentsIds` are checked: if a `File` has zero remaining links across `IncidentVersion`, `ActionVersion`, and `ActionState`, it is deleted from Prisma and from `uploads/`.
- **UI & Lint:**
  - Install `@reui/c-file-upload-6` (and required UI dependencies) via `shadcn` CLI.
  - Add `@shadcn/lint` contracts in `.oxlintrc.json` for any newly added UI components.
  - In `IncidentForm`: move `classificationsIds` `MultiCombobox` to the first slot of `"Detalles operativos y clasificación técnica"` with `md:col-span-2`; remove `"Clasificaciones y archivos adjuntos"` and add a dedicated `"Archivos adjuntos"` card rendering the `@reui/c-file-upload-6`-based component.

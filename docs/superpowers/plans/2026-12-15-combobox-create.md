# Combobox Inline Create & Deferred Incident Classifications Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add optional inline item creation (`onCreate`) to `src/components/ui/combobox.tsx`, `SingleCombobox`, and `MultiCombobox`, and wire it to Classifications in `IncidentForm` so newly created classifications are persisted in the database only when the incident form is successfully submitted.

**Architecture:** `ComboboxCreate` in `src/components/ui/combobox.tsx` renders a creation action button inside `ComboboxContent` whenever the trimmed search input does not exactly match (case-insensitive) an existing item. `SingleCombobox` and `MultiCombobox` manage `inputValue` and accept an optional `onCreate` callback, selecting the created item automatically. In `IncidentForm`, `onCreate` creates temporary negative-ID items locally; upon form submission, negative IDs are mapped to `newClassifications: string[]`, which `createIncident` and `updateIncident` persist atomically inside `prisma.$transaction` (with `classification: ["create"]` permission check).

**Tech Stack:** Next.js 16, React 19, TypeScript, `@base-ui/react`, Prisma 7, Zod 4, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-15-combobox-create-design.md`

---

### Task 1: Add `ComboboxCreate` to `src/components/ui/combobox.tsx`

**Files:**

- Modify: `src/components/ui/combobox.tsx`

- [ ] **Step 1:** Export `ComboboxCreate` from `src/components/ui/combobox.tsx` (styled consistently with `ComboboxItem`, using `IconPlus` from `@tabler/icons-react`). It accepts `label` (or `query`), `onCreate`, `disabled`, and `className`.
- [ ] **Step 2:** Verify `ComboboxContent` / `ComboboxEmpty` work cleanly when `ComboboxCreate` is rendered (including when `ComboboxList` is empty or has partial matches).

### Task 2: Support `onCreate` in `SingleCombobox` and `MultiCombobox`

**Files:**

- Modify: `src/components/single-combobox.tsx`
- Modify: `src/components/multi-combobox.tsx`

- [ ] **Step 1:** Add `onCreate?: (query: string) => T | undefined | Promise<T | undefined>` to `SingleComboboxProps<T>` and `MultiComboboxProps<T>`.
- [ ] **Step 2:** Control `inputValue` / `onInputValueChange` in both components, compute `trimmedQuery` and `hasExactMatch` (case-insensitive against `getLabel(item)`), and render `ComboboxCreate` when `onCreate && trimmedQuery.length > 0 && !hasExactMatch`.
- [ ] **Step 3:** On create: await `onCreate(trimmedQuery)` (handling loading/disabled state while pending), if an item is returned select it (`onChange(created.id)` for `SingleCombobox`, or append `created.id` if not already in `values` for `MultiCombobox`), and clear `inputValue`.
- [ ] **Step 4:** Note for `SingleCombobox` when `renderValue` is used: `ComboboxInput` is inside `ComboboxContent`, and `Combobox` root controls `inputValue`. Verify clearing `inputValue` works in both modes.

### Task 3: Support `newClassifications` in incident schema, util, read, create, and update

**Files:**

- Modify: `src/modules/incident/types.ts`
- Modify: `src/modules/incident/util.ts`
- Modify: `src/modules/incident/actions/read.ts`
- Modify: `src/modules/incident/actions/create.ts`
- Modify: `src/modules/incident/actions/update.ts`
- Test: `src/modules/incident/__tests__/incident-classifications.test.ts` (or unit tests for `incidentFormSchema` & `hasIncidentChanges`)

- [ ] **Step 1:** Add `newClassifications: z.array(z.string().trim().min(1).max(255)).default([])` to `incidentFormSchema` in `src/modules/incident/types.ts`, and `canCreateClassification: boolean` to `IncidentFormData`.
- [ ] **Step 2:** Update `hasIncidentChanges` in `src/modules/incident/util.ts` to return `true` if `next.newClassifications.length > 0`.
- [ ] **Step 3:** Update `getIncidentFormData` in `src/modules/incident/actions/read.ts` to compute and return `canCreateClassification: await hasPermissions({ classification: ["create"] })`.
- [ ] **Step 4:** Create a shared helper (e.g. `resolveClassificationIds` in `src/modules/incident/util.ts` or a server helper) used by both `createIncident` and `updateIncident` inside `prisma.$transaction`:
  - If `newClassifications.length > 0`, verify `hasPermissions({ classification: ["create"] })` before transaction (or throw/return forbidden).
  - Deduplicate `newClassifications` case-insensitively while preserving order.
  - Check existing active classifications so if an active one with the same name (case-insensitive) already exists, reuse its `id`; otherwise create `classification` + `classificationVersion` (`active: true`, `updatedAt: now`, `updatedBy: Number(user.id)`).
  - Merge with `classificationsIds` (deduplicated) and connect to `incidentVersion`.
  - If any new classification was created, call `revalidatePath("/config/clasificaciones")`.
- [ ] **Step 5:** Write unit tests in Vitest for `incidentFormSchema` and `hasIncidentChanges` with `newClassifications`.

### Task 4: Wire `onCreate` for Classifications in `IncidentForm`

**Files:**

- Modify: `src/components/incident/incident-form.tsx`

- [ ] **Step 1:** Maintain local `createdClassifications` state in `IncidentForm` (with negative IDs `-1`, `-2`, … via a `useRef` counter) merged into `classifications` options.
- [ ] **Step 2:** Pass `onCreate` to `MultiCombobox` for `classificationsIds` only when `data.canCreateClassification` is `true`. If a classification with the same name (case-insensitive) already exists in the list, select that existing item instead of creating a duplicate temporary item.
- [ ] **Step 3:** In `handleSubmit`, transform `formData` into the submission payload by splitting `formData.classificationsIds` into positive IDs (`classificationsIds`) and names of selected negative-ID items (`newClassifications`), then validate with `incidentFormSchema.safeParse(payload)`.

### Task 5: Verification

- [ ] **Step 1:** Run `npm test` and verify all tests pass.
- [ ] **Step 2:** Run `npm run check` (`oxlint && oxfmt --check && tsc --noEmit`) and fix any issues until there are zero errors or warnings.

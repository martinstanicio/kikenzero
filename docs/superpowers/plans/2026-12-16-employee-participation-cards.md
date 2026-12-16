# Employee Participation Cards Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Show all incidents, quick observations, BOS evaluations, and actions where an employee participates on `/empleados/[username]`, grouped into individual cards by entity and participation type, hiding empty categories.

**Architecture:** Add a dedicated `getEmployeeParticipation(employeeId)` server action in `src/modules/employee/actions/read.ts` that queries Prisma per module while enforcing both module-level `read` permissions and each module's existing row-level visibility rules (latest active version for incidents, non-deleted + review visibility for quick observations, hierarchy/evaluator visibility for BOS, and latest version + hierarchy/review visibility for actions). Render the non-empty categories in a new `EmployeeParticipation` component using the existing `*Item` components inside `empleados/[username]/page.tsx`.

**Tech Stack:** Next.js 16 (App Router, Server Components, Server Actions), Prisma 7, TypeScript, Tailwind CSS, shadcn/ui + Tabler Icons, Vitest.

**Spec:** [2026-12-16-employee-participation-cards-design.md](file:///c:/Users/user/Documents/kikenzero/docs/superpowers/specs/2026-12-16-employee-participation-cards-design.md)

## Global Constraints

- Always leave a blank line before `return` statements, unless the `return` statement is the only statement in the block.
- Always run `npm run check` (`oxlint && oxfmt --check && tsc --noEmit`) after making changes until there are no errors or warnings.
- Empty participation categories must not render a `Card`.
- Enforce module `read` permissions (`incident`, `quick-observation`, `bos-evaluation`, `action`) and existing row-level visibility rules without throwing `forbidden()` when a viewer has `employee: ["read"]` but lacks `read` on one of the 4 modules.

## Review Focus

- Historical `IncidentVersion` or `ActionVersion` where the employee participated in an older version but was removed in the latest version must NOT appear in the current participation cards.
- Deactivated incidents (`latestVersion.active === false`) must NOT appear.
- Soft-deleted quick observations (`deletedAt !== null`) or unapproved quick observations when the viewer lacks `quick-observation: ["review"]` must NOT appear.
- Unapproved actions or restricted BOS evaluations when the viewer lacks hierarchy/review visibility must NOT leak.
- Missing `read` permission on one of the 4 modules must gracefully omit that module's cards without failing the employee page.

---

### Task 1: Add `EmployeeParticipation` types and `getEmployeeParticipation` server action

**Files:**

- Modify: `src/modules/employee/types.ts`
- Modify: `src/modules/employee/actions/read.ts`
- Test: `tests/modules/employee/actions.test.ts`

**Interfaces:**

- Consumes:
  - `hasPermissions` from `@/lib/permissions`
  - `getCurrentUser` from `@/auth`
  - `prisma` from `@/lib/prisma`
  - `LATEST_VERSION_ORDER_BY` from `@/lib/util`
  - `IncidentItemData` from `@/components/incident/incident-item`
  - `QuickObservationItemData` from `@/components/quick-observation/quick-observation-item`
  - `BosEvaluationItemData` from `@/components/bos/bos-evaluation-item`
  - `ActionItemData` from `@/components/action/action-item`
  - `bosEvaluationInclude` from `@/modules/bos-evaluation/types`
  - `canAccessAllBosEvaluations`, `canReadBosEvaluation`, `getSubordinateIds`, `toBosEvaluationListItem` from `@/modules/bos-evaluation/util`
  - `actionListInclude` from `@/modules/action/types`
  - `getActionVisibilityIds`, `getActionVisibilityIdsForResponsibles`, `toActionListItem` from `@/modules/action/util`
- Produces:
  - `EmployeeParticipation` type exported from `src/modules/employee/types.ts`:
    ```ts
    export type EmployeeParticipation = {
      involvedIncidents: IncidentItemData[];
      witnessIncidents: IncidentItemData[];
      managedIncidents: IncidentItemData[];
      proposedQuickObservations: QuickObservationItemData[];
      reviewedQuickObservations: QuickObservationItemData[];
      observedBosEvaluations: BosEvaluationItemData[];
      evaluatorBosEvaluations: BosEvaluationItemData[];
      responsibleActions: ActionItemData[];
    };
    ```
  - `getEmployeeParticipation(employeeId: number): Promise<ActionResponse<EmployeeParticipation>>` exported from `src/modules/employee/actions/read.ts`

- [ ] **Step 1: Add `EmployeeParticipation` type to `src/modules/employee/types.ts`**

Export `EmployeeParticipation` with the 8 typed arrays (`involvedIncidents`, `witnessIncidents`, `managedIncidents`, `proposedQuickObservations`, `reviewedQuickObservations`, `observedBosEvaluations`, `evaluatorBosEvaluations`, `responsibleActions`).

- [ ] **Step 2: Write failing tests in `tests/modules/employee/actions.test.ts`**

Write Vitest unit tests mocking `@/lib/prisma`, `@/auth`, `@/lib/permissions`, `@/modules/bos-evaluation/util`, and `@/modules/action/util` covering:

1. `throws forbidden when viewer lacks employee:read`.
2. `omits modules where viewer lacks read permission without throwing`.
3. `partitions active latest-version incidents into involved, witness, and managed, excluding inactive incidents and historical-only participation`.
4. `partitions non-deleted quick observations into proposed and reviewed, filtering to status "aprobado" when viewer lacks quick-observation:review`.
5. `partitions BOS evaluations into observed and evaluator, filtering by canReadBosEvaluation`.
6. `returns responsible actions from latest action version, filtering out unapproved actions when viewer lacks review/responsible/hierarchy visibility and excluding historical-only responsibility`.

- [ ] **Step 3: Run test to verify it fails**

Run: `npm test -- tests/modules/employee/actions.test.ts`
Expected: FAIL because `getEmployeeParticipation` is not exported from `@/modules/employee/actions/read`.

- [ ] **Step 4: Implement `getEmployeeParticipation(employeeId: number)` in `src/modules/employee/actions/read.ts`**

Implementation details:

- Check `hasPermissions({ employee: ["read"] })` (call `forbidden()` if false).
- Check `read` permissions in parallel for `incident`, `quick-observation`, `bos-evaluation`, `action`, plus `quick-observation: ["review"]` and `action: ["review"]`.
- Fetch only the modules the viewer can read in parallel:
  - **Incidents:** `prisma.incident.findMany` with `where: { versions: { some: { OR: [{ managerId: employeeId }, { involvedEmployees: { some: { id: employeeId } } }, { witnessEmployees: { some: { id: employeeId } } }] } } }`, `include: { versions: { orderBy: LATEST_VERSION_ORDER_BY, take: 1, select: { id: true, code: true, description: true, incidentDateTime: true, active: true, managerId: true, involvedEmployees: { select: { id: true } }, witnessEmployees: { select: { id: true } } } } }`. Keep only `latestVersion?.active`, sort by `incidentDateTime` desc, and partition by checking `latestVersion.involvedEmployees.some(...)`, `latestVersion.witnessEmployees.some(...)`, and `latestVersion.managerId === employeeId`.
  - **Quick Observations:** `prisma.quickObservation.findMany` with `where: { deletedAt: null, OR: [{ createdBy: employeeId }, { reviewedBy: employeeId }], ...(canReviewQuickObservations ? {} : { status: "aprobado" }) }`, `include: { creator: { select: { email: true, image: true, name: true } } }`, `orderBy: [{ createdAt: "desc" }, { id: "desc" }]`. Partition by `createdBy === employeeId` and `reviewedBy === employeeId`.
  - **BOS Evaluations:** `prisma.bosEvaluation.findMany` with `where: { OR: [{ observedId: employeeId }, { evaluatorId: employeeId }] }`, `include: bosEvaluationInclude`, `orderBy: [{ evaluationDate: "desc" }, { id: "desc" }]`. Filter with `canReadBosEvaluation(userId, canAccessAll, subordinateIds, evaluation)`, map with `toBosEvaluationListItem`, and partition by `observedId === employeeId` and `evaluatorId === employeeId`.
  - **Actions:** `prisma.action.findMany` with `where: { versions: { some: { responsibles: { some: { id: employeeId } } } } }`, `include: actionListInclude`. Map with `toActionListItem`, filter to `mapped.responsibles.some((r) => r.id === employeeId)` and `(isApproved || canReviewActions || isViewerResponsible || isInHierarchy)`, and sort by `dueDate` asc.
- Wrap in `cache(...)` and return `{ success: true, data: ... }` (or `{ success: false, data: { message: "Error al obtener la participación del empleado", errors: [error] } }` on DB error).

- [ ] **Step 5: Run tests to verify they pass**

Run: `npm test -- tests/modules/employee/actions.test.ts`
Expected: PASS (all 6 tests pass).

---

### Task 2: Create `EmployeeParticipation` UI component and integrate into `empleados/[username]/page.tsx`

**Files:**

- Create: `src/components/employee/employee-participation.tsx`
- Modify: `src/app/(default)/empleados/[username]/page.tsx`

**Interfaces:**

- Consumes:
  - `EmployeeParticipation` from `@/modules/employee/types`
  - `getEmployeeParticipation` from `@/modules/employee/actions/read`
  - `IncidentItem`, `QuickObservationItem`, `BosEvaluationItem`, `ActionItem`
  - `Card`, `CardAction`, `CardContent`, `CardHeader`, `CardTitle` from `@/components/ui/card`
  - `ItemGroup` from `@/components/ui/item`
  - `Tooltip`, `TooltipContent`, `TooltipTrigger` from `@/components/ui/tooltip`
- Produces:
  - `EmployeeParticipation` component (`export function EmployeeParticipation({ participation }: { participation: EmployeeParticipation })`) in `src/components/employee/employee-participation.tsx`

- [ ] **Step 1: Create `src/components/employee/employee-participation.tsx`**

Implement a clean, DRY component that renders a 2-column responsive grid (`grid grid-cols-1 items-start gap-6 lg:grid-cols-2`) of `Card`s, one per non-empty category:

- _Incidentes en los que fue involucrado_ (`IconFall`, `IncidentItem` -> `/incidentes/${incident.code}`, tooltip `"Ver incidente"`)
- _Incidentes en los que fue testigo_ (`IconFall`, `IncidentItem` -> `/incidentes/${incident.code}`, tooltip `"Ver incidente"`)
- _Incidentes como gerente responsable_ (`IconFall`, `IncidentItem` -> `/incidentes/${incident.code}`, tooltip `"Ver incidente"`)
- _Observaciones rápidas propuestas_ (`IconEyeSearch`, `QuickObservationItem` -> `/observaciones-rapidas/${observation.id}`, tooltip `"Ver observación rápida"`)
- _Observaciones rápidas revisadas_ (`IconEyeSearch`, `QuickObservationItem` -> `/observaciones-rapidas/${observation.id}`, tooltip `"Ver observación rápida"`)
- _BOS en las que fue evaluado_ (`IconClipboardCheck`, `BosEvaluationItem` -> `/bos/${evaluation.bosTemplateId}`, tooltip `"Ver BOS"`)
- _BOS que evaluó_ (`IconClipboardCheck`, `BosEvaluationItem` -> `/bos/${evaluation.bosTemplateId}`, tooltip `"Ver BOS"`)
- _Acciones de las que es responsable_ (`IconChecklist`, `ActionItem` -> `/acciones/${action.id}`, tooltip `"Ver acción"`)

Use a shared `ParticipationCard` helper inside the file so the `Card` + `CardHeader` + `CardTitle` + `CardAction` + `ItemGroup` markup is not duplicated 8 times. Return `null` if all 8 arrays are empty.

- [ ] **Step 2: Integrate `getEmployeeParticipation` and `EmployeeParticipation` in `src/app/(default)/empleados/[username]/page.tsx`**

Call `getEmployeeParticipation(employee.id)` after `getEmployee(Number(username))` succeeds (throwing if `!participationResponse.success`), and render `<EmployeeParticipation participation={participationResponse.data} />` below the `EmployeeIntroduction` / `EmployeeHierarchy` grid.

---

### Task 3: Full verification

**Files:**

- Verify all modified/created files

- [ ] **Step 1: Run full test suite**

Run: `npm test`
Expected: All test suites pass.

- [ ] **Step 2: Run lint, format check, and typecheck**

Run: `npm run check`
Expected: Exit code 0 with no errors or warnings (if formatting fails, run `npm run fix` and re-run `npm run check`).

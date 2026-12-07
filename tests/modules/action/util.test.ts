import { beforeEach, describe, expect, it, vi } from "vitest";

const { prismaMock } = vi.hoisted(() => ({
  prismaMock: {
    employee: {
      findMany: vi.fn(),
    },
    incident: {
      findMany: vi.fn(),
    },
    quickObservation: {
      findMany: vi.fn(),
      count: vi.fn(),
    },
    bosEvaluation: {
      findMany: vi.fn(),
    },
    file: {
      findMany: vi.fn(),
      count: vi.fn(),
    },
    action: {
      findFirst: vi.fn(),
      findMany: vi.fn(),
    },
  },
}));

vi.mock("@/lib/prisma", () => ({
  prisma: prismaMock,
}));

import {
  ActionRuleError,
  getActionVisibilityIds,
  getNextActionCode,
  hasCurrentActionOrigin,
  isInActionResponsibleHierarchy,
  toActionListItem,
  toActionWithDetails,
  validateActionAttachments,
  validateActionQuickObservations,
  validateActionRelations,
} from "@/modules/action/util";

function makeActionRow(overrides: Record<string, unknown> = {}) {
  return {
    id: 1,
    code: "AC-2026-000001",
    createdAt: new Date("2026-03-15T10:00:00.000Z"),
    createdBy: 1,
    versions: [
      {
        id: 10,
        actionId: 1,
        description: "Install guard",
        updatedAt: new Date("2026-03-15T10:00:00.000Z"),
        updatedBy: 1,
        responsibles: [],
        incidents: [],
        quickObservations: [],
        attachments: [],
      },
    ],
    states: [
      {
        id: 20,
        actionId: 1,
        state: "abierta" as const,
        notes: null,
        createdAt: new Date("2026-03-15T10:00:00.000Z"),
        createdBy: 1,
        attachments: [],
      },
    ],
    ...overrides,
  };
}

describe("action util", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("ACT-UTIL-01: toActionListItem and toActionWithDetails return null when versions[0] or states[0] is missing, and map fields when present", () => {
    expect(toActionListItem(makeActionRow({ versions: [] }) as never)).toBeNull();
    expect(toActionListItem(makeActionRow({ states: [] }) as never)).toBeNull();
    expect(toActionWithDetails(makeActionRow({ versions: [] }) as never)).toBeNull();
    expect(toActionWithDetails(makeActionRow({ states: [] }) as never)).toBeNull();

    const listItem = toActionListItem(makeActionRow() as never);
    expect(listItem).toMatchObject({
      id: 1,
      code: "AC-2026-000001",
      description: "Install guard",
      state: "abierta",
    });

    const details = toActionWithDetails(makeActionRow() as never);
    expect(details).toMatchObject({
      id: 1,
      code: "AC-2026-000001",
      description: "Install guard",
      state: "abierta",
    });
  });

  it("ACT-UTIL-02: getActionVisibilityIds and isInActionResponsibleHierarchy traverse supervisorId chains and stop on cycles or self-supervisors", async () => {
    prismaMock.employee.findMany.mockResolvedValue([
      { id: 1, supervisorId: 2 },
      { id: 2, supervisorId: 3 },
      { id: 3, supervisorId: 2 }, // cycle 2 <-> 3
      { id: 4, supervisorId: 4 }, // self-supervisor
    ]);

    const ids = await getActionVisibilityIds([1, 4]);
    expect(ids.get(1)).toEqual(new Set([1, 2, 3]));
    expect(ids.get(4)).toEqual(new Set([4]));

    const inHierarchy = await isInActionResponsibleHierarchy(3, [1]);
    expect(inHierarchy).toBe(true);

    const notInHierarchy = await isInActionResponsibleHierarchy(4, [1]);
    expect(notInHierarchy).toBe(false);
  });

  it("ACT-UTIL-03: validateActionRelations throws ActionRuleError for empty responsibles, empty origins, inactive responsibles, or inactive incidents", async () => {
    await expect(validateActionRelations([], [1], [], [])).rejects.toThrow(
      new ActionRuleError("Debe asignar al menos un responsable activo"),
    );

    await expect(validateActionRelations([1], [], [], [])).rejects.toThrow(
      new ActionRuleError("Debe vincular al menos un evento de origen"),
    );

    prismaMock.employee.findMany.mockResolvedValue([]);
    await expect(validateActionRelations([1], [1], [], [])).rejects.toThrow(
      new ActionRuleError("Todos los responsables deben ser empleados internos activos"),
    );

    prismaMock.employee.findMany.mockResolvedValue([{ id: 1 }]);
    prismaMock.incident.findMany.mockResolvedValue([]);
    await expect(validateActionRelations([1], [10], [], [])).rejects.toThrow(
      new ActionRuleError("Solo se pueden vincular incidentes activos"),
    );
  });

  it("ACT-UTIL-04: validateActionQuickObservations and validateActionAttachments throw ActionRuleError when counts do not match", async () => {
    prismaMock.quickObservation.findMany.mockResolvedValue([]);
    await expect(validateActionQuickObservations([1])).rejects.toThrow(
      new ActionRuleError(
        "Solo se pueden vincular observaciones rápidas aprobadas y no eliminadas",
      ),
    );

    prismaMock.file.findMany.mockResolvedValue([]);
    await expect(validateActionAttachments([1])).rejects.toThrow(
      new ActionRuleError("Uno o más archivos no existen o fueron eliminados"),
    );
  });

  it("ACT-UTIL-05: hasCurrentActionOrigin returns true only when latest version of an action links the origin", async () => {
    prismaMock.action.findMany.mockResolvedValueOnce([
      {
        id: 1,
        versions: [{ incidents: [{ incidentId: 10 }], quickObservations: [] }],
      },
    ]);

    expect(await hasCurrentActionOrigin({ incidentId: 10 })).toBe(true);

    prismaMock.action.findMany.mockResolvedValueOnce([
      {
        id: 1,
        versions: [{ incidents: [], quickObservations: [] }],
      },
    ]);

    expect(await hasCurrentActionOrigin({ incidentId: 10 })).toBe(false);
  });

  it("ACT-UTIL-06: getNextActionCode formats AC-${year}-000001 when no prior action exists and increments otherwise", async () => {
    prismaMock.action.findFirst.mockResolvedValueOnce(null);

    expect(await getNextActionCode(2026)).toBe("AC-2026-000001");

    prismaMock.action.findFirst.mockResolvedValueOnce({ code: "AC-2026-000009" });

    expect(await getNextActionCode(2026)).toBe("AC-2026-000010");
  });
});

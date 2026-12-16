import { beforeEach, describe, expect, it, vi } from "vitest";

import { NEXT_FORBIDDEN_ERROR, createMockUser } from "../../helpers/fixtures";

const {
  prismaMock,
  getCurrentUserMock,
  hasPermissionsMock,
  canAccessAllBosEvaluationsMock,
  canReadBosEvaluationMock,
  getSubordinateIdsMock,
  toBosEvaluationListItemMock,
  getActionVisibilityIdsMock,
  getActionVisibilityIdsForResponsiblesMock,
  toActionListItemMock,
} = vi.hoisted(() => ({
  prismaMock: {
    employee: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
    },
    incident: {
      findMany: vi.fn(),
    },
    quickObservation: {
      findMany: vi.fn(),
    },
    bosEvaluation: {
      findMany: vi.fn(),
    },
    action: {
      findMany: vi.fn(),
    },
  },
  getCurrentUserMock: vi.fn(),
  hasPermissionsMock: vi.fn(),
  canAccessAllBosEvaluationsMock: vi.fn(),
  canReadBosEvaluationMock: vi.fn(),
  getSubordinateIdsMock: vi.fn(),
  toBosEvaluationListItemMock: vi.fn(),
  getActionVisibilityIdsMock: vi.fn(),
  getActionVisibilityIdsForResponsiblesMock: vi.fn(),
  toActionListItemMock: vi.fn(),
}));

vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react")>();

  return {
    ...actual,
    cache: <T extends (...args: never[]) => unknown>(fn: T) => fn,
  };
});

vi.mock("next/navigation", () => ({
  forbidden: () => {
    throw NEXT_FORBIDDEN_ERROR;
  },
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

vi.mock("@/auth", () => ({
  getCurrentUser: getCurrentUserMock,
}));

vi.mock("@/lib/permissions", () => ({
  hasPermissions: hasPermissionsMock,
}));

vi.mock("@/lib/prisma", () => ({
  prisma: prismaMock,
}));

vi.mock("@/modules/bos-evaluation/util", () => ({
  canAccessAllBosEvaluations: canAccessAllBosEvaluationsMock,
  canReadBosEvaluation: canReadBosEvaluationMock,
  getSubordinateIds: getSubordinateIdsMock,
  toBosEvaluationListItem: toBosEvaluationListItemMock,
}));

vi.mock("@/modules/action/util", () => ({
  getActionVisibilityIds: getActionVisibilityIdsMock,
  getActionVisibilityIdsForResponsibles: getActionVisibilityIdsForResponsiblesMock,
  toActionListItem: toActionListItemMock,
}));

import { getEmployeeParticipation } from "@/modules/employee/actions/read";

const EMPLOYEE_ID = 42;
const VIEWER_ID = 7;

function allowPermissions(allowed: Record<string, boolean>) {
  hasPermissionsMock.mockImplementation(async (request: Record<string, string[]>) => {
    const key = Object.entries(request)
      .map(([resource, actions]) => `${resource}:${actions.join(",")}`)
      .join("|");

    return allowed[key] ?? false;
  });
}

describe("getEmployeeParticipation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getCurrentUserMock.mockResolvedValue({ id: String(VIEWER_ID) });
    allowPermissions({
      "employee:read": true,
      "incident:read": true,
      "quick-observation:read": true,
      "quick-observation:review": true,
      "bos-evaluation:read": true,
      "action:read": true,
      "action:review": true,
    });
    prismaMock.incident.findMany.mockResolvedValue([]);
    prismaMock.quickObservation.findMany.mockResolvedValue([]);
    prismaMock.bosEvaluation.findMany.mockResolvedValue([]);
    prismaMock.action.findMany.mockResolvedValue([]);
    canAccessAllBosEvaluationsMock.mockResolvedValue(true);
    getSubordinateIdsMock.mockResolvedValue(new Set<number>());
    canReadBosEvaluationMock.mockReturnValue(true);
    toBosEvaluationListItemMock.mockImplementation((item) => item);
    getActionVisibilityIdsMock.mockResolvedValue(new Map<number, Set<number>>());
    getActionVisibilityIdsForResponsiblesMock.mockReturnValue(new Set<number>());
  });

  it("throws forbidden when viewer lacks employee:read", async () => {
    allowPermissions({ "employee:read": false });

    await expect(getEmployeeParticipation(EMPLOYEE_ID)).rejects.toThrow(NEXT_FORBIDDEN_ERROR);
  });

  it("omits modules where viewer lacks read permission without throwing", async () => {
    allowPermissions({
      "employee:read": true,
      "incident:read": true,
      "quick-observation:read": false,
      "bos-evaluation:read": false,
      "action:read": false,
    });

    const result = await getEmployeeParticipation(EMPLOYEE_ID);

    expect(result.success).toBe(true);
    if (!result.success) return;

    expect(prismaMock.incident.findMany).toHaveBeenCalledTimes(1);
    expect(prismaMock.quickObservation.findMany).not.toHaveBeenCalled();
    expect(prismaMock.bosEvaluation.findMany).not.toHaveBeenCalled();
    expect(prismaMock.action.findMany).not.toHaveBeenCalled();
    expect(result.data.proposedQuickObservations).toEqual([]);
    expect(result.data.reviewedQuickObservations).toEqual([]);
    expect(result.data.observedBosEvaluations).toEqual([]);
    expect(result.data.evaluatorBosEvaluations).toEqual([]);
    expect(result.data.responsibleActions).toEqual([]);
  });

  it("partitions active latest-version incidents and excludes inactive or historical-only participation", async () => {
    prismaMock.incident.findMany.mockResolvedValue([
      {
        id: 1,
        versions: [
          {
            id: 11,
            code: "INC-001",
            description: "Involved active",
            incidentDateTime: new Date("2026-12-01T10:00:00Z"),
            active: true,
            managerId: 99,
            involvedEmployees: [{ id: EMPLOYEE_ID }],
            witnessEmployees: [],
          },
        ],
      },
      {
        id: 2,
        versions: [
          {
            id: 22,
            code: "INC-002",
            description: "Witness and manager",
            incidentDateTime: new Date("2026-12-02T10:00:00Z"),
            active: true,
            managerId: EMPLOYEE_ID,
            involvedEmployees: [],
            witnessEmployees: [{ id: EMPLOYEE_ID }],
          },
        ],
      },
      {
        id: 3,
        versions: [
          {
            id: 33,
            code: "INC-003",
            description: "Deactivated incident",
            incidentDateTime: new Date("2026-12-03T10:00:00Z"),
            active: false,
            managerId: EMPLOYEE_ID,
            involvedEmployees: [{ id: EMPLOYEE_ID }],
            witnessEmployees: [],
          },
        ],
      },
      {
        id: 4,
        versions: [
          {
            id: 44,
            code: "INC-004",
            description: "Removed in latest version",
            incidentDateTime: new Date("2026-12-04T10:00:00Z"),
            active: true,
            managerId: 99,
            involvedEmployees: [{ id: 100 }],
            witnessEmployees: [],
          },
        ],
      },
    ]);

    const result = await getEmployeeParticipation(EMPLOYEE_ID);

    expect(result.success).toBe(true);
    if (!result.success) return;

    expect(result.data.involvedIncidents.map((item) => item.code)).toEqual(["INC-001"]);
    expect(result.data.witnessIncidents.map((item) => item.code)).toEqual(["INC-002"]);
    expect(result.data.managedIncidents.map((item) => item.code)).toEqual(["INC-002"]);
  });

  it("partitions quick observations and filters unapproved when viewer lacks quick-observation:review", async () => {
    allowPermissions({
      "employee:read": true,
      "quick-observation:read": true,
      "quick-observation:review": false,
    });

    const creator = createMockUser({ id: EMPLOYEE_ID });
    prismaMock.quickObservation.findMany.mockResolvedValue([
      {
        id: 10,
        description: "Proposed by employee",
        createdBy: EMPLOYEE_ID,
        reviewedBy: null,
        creator,
      },
      {
        id: 11,
        description: "Reviewed by employee",
        createdBy: 99,
        reviewedBy: EMPLOYEE_ID,
        creator: createMockUser({ id: 99 }),
      },
    ]);

    const result = await getEmployeeParticipation(EMPLOYEE_ID);

    expect(result.success).toBe(true);
    if (!result.success) return;

    expect(prismaMock.quickObservation.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          deletedAt: null,
          status: "aprobado",
        }),
      }),
    );
    expect(result.data.proposedQuickObservations.map((item) => item.id)).toEqual([10]);
    expect(result.data.reviewedQuickObservations.map((item) => item.id)).toEqual([11]);
  });

  it("partitions BOS evaluations into observed and evaluator respecting canReadBosEvaluation", async () => {
    const observedEval = {
      id: 201,
      bosTemplateId: 5,
      bosTemplateTitle: "BOS Planta",
      evaluationDate: new Date("2026-12-05T10:00:00Z"),
      evaluatorId: 99,
      observedId: EMPLOYEE_ID,
      observed: createMockUser({ id: EMPLOYEE_ID }),
      responses: [{ frequency: 4 }],
    };
    const evaluatorEval = {
      id: 202,
      bosTemplateId: 6,
      bosTemplateTitle: "BOS Taller",
      evaluationDate: new Date("2026-12-06T10:00:00Z"),
      evaluatorId: EMPLOYEE_ID,
      observedId: 88,
      observed: createMockUser({ id: 88 }),
      responses: [{ frequency: 5 }],
    };
    const hiddenEval = {
      id: 203,
      bosTemplateId: 7,
      bosTemplateTitle: "BOS Privada",
      evaluationDate: new Date("2026-12-07T10:00:00Z"),
      evaluatorId: EMPLOYEE_ID,
      observedId: 77,
      observed: createMockUser({ id: 77 }),
      responses: [{ frequency: 3 }],
    };

    prismaMock.bosEvaluation.findMany.mockResolvedValue([observedEval, evaluatorEval, hiddenEval]);
    canReadBosEvaluationMock.mockImplementation(
      (_userId: number, _all: boolean, _subs: Set<number>, item: { id: number }) => item.id !== 203,
    );

    const result = await getEmployeeParticipation(EMPLOYEE_ID);

    expect(result.success).toBe(true);
    if (!result.success) return;

    expect(result.data.observedBosEvaluations.map((item) => item.id)).toEqual([201]);
    expect(result.data.evaluatorBosEvaluations.map((item) => item.id)).toEqual([202]);
  });

  it("filters responsible actions by latest version and viewer visibility", async () => {
    allowPermissions({
      "employee:read": true,
      "action:read": true,
      "action:review": false,
    });

    const updater = createMockUser({ id: 1 });
    prismaMock.action.findMany.mockResolvedValue([{ id: 301 }, { id: 302 }, { id: 303 }]);

    toActionListItemMock.mockImplementation((action: { id: number }) => {
      if (action.id === 301) {
        return {
          id: 301,
          description: "Approved action",
          dueDate: new Date("2026-12-20T00:00:00Z"),
          state: "aprobada",
          stateUpdater: updater,
          responsibles: [{ id: EMPLOYEE_ID }],
        };
      }

      if (action.id === 302) {
        return {
          id: 302,
          description: "Unapproved hidden action",
          dueDate: new Date("2026-12-15T00:00:00Z"),
          state: "abierta",
          stateUpdater: updater,
          responsibles: [{ id: EMPLOYEE_ID }],
        };
      }

      return {
        id: 303,
        description: "Removed responsible in latest version",
        dueDate: new Date("2026-12-10T00:00:00Z"),
        state: "aprobada",
        stateUpdater: updater,
        responsibles: [{ id: 999 }],
      };
    });

    const result = await getEmployeeParticipation(EMPLOYEE_ID);

    expect(result.success).toBe(true);
    if (!result.success) return;

    expect(result.data.responsibleActions.map((item) => item.id)).toEqual([301]);
  });
});

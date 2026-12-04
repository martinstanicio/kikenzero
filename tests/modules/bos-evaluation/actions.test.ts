import { beforeEach, describe, expect, it, vi } from "vitest";

import { NEXT_FORBIDDEN_ERROR, NEXT_NOT_FOUND_ERROR, createMockUser } from "../../helpers/fixtures";

const {
  prismaMock,
  txMock,
  getCurrentUserMock,
  hasPermissionsMock,
  revalidatePathMock,
  getBosTemplatesMock,
  getDepartmentsMock,
  getEmployeesMock,
} = vi.hoisted(() => {
  const tx = {
    bosEvaluation: {
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      delete: vi.fn(),
    },
    bosEvaluationItem: {
      deleteMany: vi.fn(),
    },
    bosTemplate: {
      findUnique: vi.fn(),
    },
    department: {
      findUnique: vi.fn(),
    },
    employee: {
      findUnique: vi.fn(),
    },
  };

  return {
    txMock: tx,
    prismaMock: {
      $transaction: vi.fn(async (fn: (client: typeof tx) => Promise<unknown>) => fn(tx)),
      bosEvaluation: {
        findMany: vi.fn(),
        findUnique: vi.fn(),
      },
      employee: {
        findMany: vi.fn(),
      },
    },
    getCurrentUserMock: vi.fn(),
    hasPermissionsMock: vi.fn(),
    revalidatePathMock: vi.fn(),
    getBosTemplatesMock: vi.fn(),
    getDepartmentsMock: vi.fn(),
    getEmployeesMock: vi.fn(),
  };
});

vi.mock("@/lib/prisma", () => ({
  prisma: prismaMock,
}));

vi.mock("@/auth", () => ({
  getCurrentUser: getCurrentUserMock,
}));

vi.mock("@/lib/permissions", () => ({
  hasPermissions: hasPermissionsMock,
}));

vi.mock("next/navigation", () => ({
  forbidden: vi.fn(() => {
    throw NEXT_FORBIDDEN_ERROR;
  }),
  notFound: vi.fn(() => {
    throw NEXT_NOT_FOUND_ERROR;
  }),
  redirect: vi.fn((url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`);
  }),
}));

vi.mock("next/cache", () => ({
  revalidatePath: revalidatePathMock,
}));

vi.mock("react", () => ({
  cache: <T extends (...args: unknown[]) => unknown>(fn: T) => fn,
}));

vi.mock("@/modules/bos-template/actions/read", () => ({
  getBosTemplates: getBosTemplatesMock,
}));

vi.mock("@/modules/department/actions/read", () => ({
  getDepartments: getDepartmentsMock,
}));

vi.mock("@/modules/employee/actions/read", () => ({
  getEmployees: getEmployeesMock,
}));

import { createBosEvaluation } from "@/modules/bos-evaluation/actions/create";
import { deleteBosEvaluation } from "@/modules/bos-evaluation/actions/delete";
import {
  getBosEvaluation,
  getBosEvaluationFormData,
  getBosEvaluations,
} from "@/modules/bos-evaluation/actions/read";

function makeEvaluationRow(overrides: Record<string, unknown> = {}) {
  return {
    id: 1,
    bosTemplateId: 1,
    bosTemplateVersionId: 10,
    evaluatorId: 6,
    observedId: 11,
    departmentId: 2,
    evaluationDate: new Date("2026-04-01T14:00:00.000Z"),
    comments: "Todo bien",
    createdAt: new Date("2026-04-01T14:00:00.000Z"),
    bosTemplate: { id: 1, code: "BOS-0001" },
    bosTemplateVersion: { id: 10, title: "Uso de EPP", description: null, active: true },
    evaluator: { id: 6, name: "Charles", roles: [] },
    observed: { id: 11, name: "Franco", roles: [] },
    department: {
      id: 2,
      versions: [{ id: 20, departmentId: 2, code: "DOOR", name: "Door", active: true }],
    },
    responses: [
      {
        id: 1000,
        bosEvaluationId: 1,
        bosItemId: 100,
        frequency: 5,
        bosItem: { id: 100, order: 1, criticalBehavior: "Usa casco" },
      },
    ],
    ...overrides,
  };
}

describe("bos-evaluation actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getCurrentUserMock.mockResolvedValue(createMockUser({ id: 6 }));
    hasPermissionsMock.mockResolvedValue(true);
    prismaMock.employee.findMany.mockResolvedValue([
      { id: 1, supervisorId: 1, active: true },
      { id: 6, supervisorId: 1, active: true },
      { id: 11, supervisorId: 6, active: true },
      { id: 12, supervisorId: 7, active: true },
    ]);
    txMock.bosEvaluation.findFirst.mockResolvedValue(null);
    txMock.employee.findUnique.mockResolvedValue({ id: 11, active: true });
    txMock.bosTemplate.findUnique.mockResolvedValue({
      id: 1,
      code: "BOS-0001",
      versions: [{ id: 10, active: true, items: [{ id: 100 }] }],
    });
    txMock.department.findUnique.mockResolvedValue({
      id: 2,
      versions: [{ active: true }],
    });
    getBosTemplatesMock.mockResolvedValue({ success: true, data: [] });
    getDepartmentsMock.mockResolvedValue({ success: true, data: [] });
    getEmployeesMock.mockResolvedValue({ success: true, data: [] });
  });

  describe("createBosEvaluation", () => {
    it("BOS-EVAL-CREATE-01: calls forbidden() without { 'bos-evaluation': ['create'] }", async () => {
      hasPermissionsMock.mockResolvedValue(false);

      await expect(
        createBosEvaluation({
          bosTemplateId: 1,
          observedId: 11,
          departmentId: 2,
          responses: [{ bosItemId: 100, frequency: 5 }],
        }),
      ).rejects.toThrow(NEXT_FORBIDDEN_ERROR);
    });

    it("BOS-EVAL-CREATE-02: rejects self-evaluation", async () => {
      const result = await createBosEvaluation({
        bosTemplateId: 1,
        observedId: 6,
        departmentId: 2,
        responses: [{ bosItemId: 100, frequency: 5 }],
      });

      expect(result.success).toBe(false);
    });

    it("BOS-EVAL-CREATE-03: rejects non-subordinate for non-HSE user", async () => {
      hasPermissionsMock.mockImplementation(async (perms: Record<string, string[]>) => {
        if (perms["bos-evaluation"]?.includes("delete")) return false;

        return true;
      });
      txMock.employee.findUnique.mockResolvedValue({ id: 12, active: true });

      const result = await createBosEvaluation({
        bosTemplateId: 1,
        observedId: 12,
        departmentId: 2,
        responses: [{ bosItemId: 100, frequency: 5 }],
      });

      expect(result.success).toBe(false);
    });

    it("BOS-EVAL-CREATE-04: rejects incomplete or mismatched template responses", async () => {
      txMock.bosTemplate.findUnique.mockResolvedValue({
        id: 1,
        code: "BOS-0001",
        versions: [{ id: 10, active: true, items: [{ id: 100 }, { id: 101 }] }],
      });

      const result = await createBosEvaluation({
        bosTemplateId: 1,
        observedId: 11,
        departmentId: 2,
        responses: [{ bosItemId: 100, frequency: 5 }],
      });

      expect(result.success).toBe(false);
    });

    it("BOS-EVAL-CREATE-05: creates evaluation and revalidates paths on valid subordinate", async () => {
      hasPermissionsMock.mockImplementation(async (perms: Record<string, string[]>) => {
        if (perms["bos-evaluation"]?.includes("delete")) return false;

        return true;
      });
      txMock.bosEvaluation.create.mockResolvedValue(makeEvaluationRow());

      const result = await createBosEvaluation({
        bosTemplateId: 1,
        observedId: 11,
        departmentId: 2,
        comments: "Todo bien",
        responses: [{ bosItemId: 100, frequency: 5 }],
      });

      expect(result.success).toBe(true);
      expect(txMock.bosEvaluation.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            evaluationDate: expect.any(Date),
            evaluatorId: 6,
          }),
        }),
      );
      expect(revalidatePathMock).toHaveBeenCalledWith("/bos");
      expect(revalidatePathMock).toHaveBeenCalledWith("/bos/BOS-0001");
      expect(revalidatePathMock).toHaveBeenCalledWith("/acciones/nueva");
    });
  });

  describe("getBosEvaluations, getBosEvaluation & getBosEvaluationFormData", () => {
    it("BOS-EVAL-READ-01: filters evaluations by evaluatorId or subordinate observedId for non-HSE", async () => {
      hasPermissionsMock.mockImplementation(async (perms: Record<string, string[]>) => {
        if (perms["bos-evaluation"]?.includes("delete")) return false;

        return true;
      });

      prismaMock.bosEvaluation.findMany.mockResolvedValue([
        makeEvaluationRow({ id: 1, evaluatorId: 6, observedId: 11 }), // visible (evaluator + sub)
        makeEvaluationRow({ id: 2, evaluatorId: 1, observedId: 11 }), // visible (sub)
        makeEvaluationRow({ id: 3, evaluatorId: 1, observedId: 6 }), // NOT visible (self observed)
        makeEvaluationRow({ id: 4, evaluatorId: 1, observedId: 12 }), // NOT visible (other)
      ]);

      const result = await getBosEvaluations();

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.map((e) => e.id)).toEqual([1, 2]);
      }
    });

    it("BOS-EVAL-READ-02: getBosEvaluation calls notFound() when evaluation is not visible", async () => {
      hasPermissionsMock.mockImplementation(async (perms: Record<string, string[]>) => {
        if (perms["bos-evaluation"]?.includes("delete")) return false;

        return true;
      });
      prismaMock.bosEvaluation.findUnique.mockResolvedValue(
        makeEvaluationRow({ id: 4, evaluatorId: 1, observedId: 12 }),
      );

      await expect(getBosEvaluation(4)).rejects.toThrow(NEXT_NOT_FOUND_ERROR);
    });

    it("BOS-EVAL-READ-03: getBosEvaluationFormData returns only active subordinates for non-HSE", async () => {
      hasPermissionsMock.mockImplementation(async (perms: Record<string, string[]>) => {
        if (perms["bos-evaluation"]?.includes("delete")) return false;

        return true;
      });
      getEmployeesMock.mockResolvedValue({
        success: true,
        data: [
          { id: 6, name: "Charles", active: true },
          { id: 11, name: "Franco", active: true },
          { id: 12, name: "Pierre", active: true },
        ],
      });

      const result = await getBosEvaluationFormData();

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.employees.map((e) => e.id)).toEqual([11]);
      }
    });
  });

  describe("deleteBosEvaluation", () => {
    it("BOS-EVAL-DEL-01: calls forbidden() without { 'bos-evaluation': ['delete'] }", async () => {
      hasPermissionsMock.mockResolvedValue(false);

      await expect(deleteBosEvaluation(1)).rejects.toThrow(NEXT_FORBIDDEN_ERROR);
    });

    it("BOS-EVAL-DEL-02: blocks permanent delete when linked to actions", async () => {
      txMock.bosEvaluation.findUnique.mockResolvedValue({
        id: 1,
        code: "BOS-2026-0001",
        bosTemplate: { code: "BOS-0001" },
        _count: { actionVersions: 1 },
      });

      const result = await deleteBosEvaluation(1);

      expect(result.success).toBe(false);
      expect(txMock.bosEvaluation.delete).not.toHaveBeenCalled();
    });

    it("BOS-EVAL-DEL-03: permanently deletes responses and evaluation when unlinked", async () => {
      txMock.bosEvaluation.findUnique.mockResolvedValue({
        id: 1,
        code: "BOS-2026-0001",
        bosTemplate: { code: "BOS-0001" },
        _count: { actionVersions: 0 },
      });

      const result = await deleteBosEvaluation(1);

      expect(result.success).toBe(true);
      expect(txMock.bosEvaluationItem.deleteMany).toHaveBeenCalledWith({
        where: { bosEvaluationId: 1 },
      });
      expect(txMock.bosEvaluation.delete).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(revalidatePathMock).toHaveBeenCalledWith("/bos");
    });
  });
});

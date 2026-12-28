import { beforeEach, describe, expect, it, vi } from "vitest";

import { NEXT_FORBIDDEN_ERROR, NEXT_NOT_FOUND_ERROR, createMockUser } from "../../helpers/fixtures";

const {
  prismaMock,
  txMock,
  getCurrentUserMock,
  hasPermissionsMock,
  revalidatePathMock,
  hasCurrentActionOriginMock,
  getDepartmentsMock,
  getPotentialHarmsMock,
} = vi.hoisted(() => {
  const tx = {
    quickObservation: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
  };

  return {
    txMock: tx,
    prismaMock: {
      $transaction: vi.fn(async (fn: (client: typeof tx) => Promise<unknown>) => fn(tx)),
      quickObservation: {
        create: vi.fn(),
        findMany: vi.fn(),
        findFirst: vi.fn(),
      },
    },
    getCurrentUserMock: vi.fn(),
    hasPermissionsMock: vi.fn(),
    revalidatePathMock: vi.fn(),
    hasCurrentActionOriginMock: vi.fn(),
    getDepartmentsMock: vi.fn(),
    getPotentialHarmsMock: vi.fn(),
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

vi.mock("@/modules/action/util", () => ({
  hasCurrentActionOrigin: hasCurrentActionOriginMock,
}));

vi.mock("@/modules/department/actions/read", () => ({
  getDepartments: getDepartmentsMock,
}));

vi.mock("@/modules/potential-harm/actions/read", () => ({
  getPotentialHarms: getPotentialHarmsMock,
}));

import { createQuickObservation } from "@/modules/quick-observation/actions/create";
import { deleteQuickObservation } from "@/modules/quick-observation/actions/delete";
import {
  getQuickObservation,
  getQuickObservationFormData,
  getQuickObservations,
} from "@/modules/quick-observation/actions/read";
import {
  approveQuickObservation,
  rejectQuickObservation,
  reviewQuickObservation,
} from "@/modules/quick-observation/actions/review";

function makeQuickObservationRow(overrides: Record<string, unknown> = {}) {
  return {
    id: 1,
    code: "OBS-2026-0001",
    departmentId: 1,
    area: "Line 2",
    description: "Exposed cable",
    status: "pendiente" as const,
    createdAt: new Date("2026-03-15T10:00:00.000Z"),
    createdBy: 1,
    reviewedAt: null,
    reviewedBy: null,
    deletedAt: null,
    deletedBy: null,
    potentialHarms: [],
    department: { id: 1, versions: [] },
    ...overrides,
  };
}

describe("quick-observation actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getCurrentUserMock.mockResolvedValue(createMockUser({ id: 1 }));
    hasPermissionsMock.mockResolvedValue(true);
    hasCurrentActionOriginMock.mockResolvedValue(false);
    prismaMock.quickObservation.findFirst.mockResolvedValue(null);
    getDepartmentsMock.mockResolvedValue({ success: true, data: [] });
    getPotentialHarmsMock.mockResolvedValue({ success: true, data: [] });
  });

  describe("createQuickObservation", () => {
    it("QO-CREATE-01: calls forbidden() when { 'quick-observation': ['create'] } permission is false", async () => {
      hasPermissionsMock.mockResolvedValue(false);

      await expect(
        createQuickObservation({
          departmentId: 1,
          area: "Line 2",
          potentialHarmsIds: [1],
          description: "Exposed cable",
          attachmentsIds: [],
        }),
      ).rejects.toThrow(NEXT_FORBIDDEN_ERROR);
    });

    it("QO-CREATE-02: returns ZodError response for invalid input", async () => {
      const result = await createQuickObservation({
        departmentId: 1,
        area: "",
        potentialHarmsIds: [1],
        description: "Exposed cable",
        attachmentsIds: [],
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.data.message).toBe("El área es obligatoria");
      }
    });

    it("QO-CREATE-03: creates observation, revalidates '/observaciones-rapidas', and returns success", async () => {
      prismaMock.quickObservation.create.mockResolvedValue(makeQuickObservationRow());

      const result = await createQuickObservation({
        departmentId: 1,
        area: "Line 2",
        potentialHarmsIds: [1],
        description: "Exposed cable",
        attachmentsIds: [],
      });

      expect(result.success).toBe(true);
      expect(prismaMock.quickObservation.create).toHaveBeenCalledTimes(1);
      expect(revalidatePathMock).toHaveBeenCalledWith("/observaciones-rapidas");
    });

    it("QO-CREATE-04: returns 'Error al crear la observación rápida' on database error", async () => {
      prismaMock.quickObservation.create.mockRejectedValueOnce(new Error("DB error"));

      const result = await createQuickObservation({
        departmentId: 1,
        area: "Line 2",
        potentialHarmsIds: [1],
        description: "Exposed cable",
        attachmentsIds: [],
      });

      expect(result).toEqual({
        success: false,
        data: {
          message: "Error al crear la observación rápida",
          errors: [expect.any(Error)],
        },
      });
    });
  });

  describe("getQuickObservations & getQuickObservation & getQuickObservationFormData", () => {
    it("QO-READ-01: getQuickObservations calls forbidden() when { 'quick-observation': ['read'] } permission is false", async () => {
      hasPermissionsMock.mockResolvedValue(false);

      await expect(getQuickObservations()).rejects.toThrow(NEXT_FORBIDDEN_ERROR);
    });

    it("QO-READ-02: getQuickObservations filters by status: 'aprobado' when review permission is false, and omits status filter when true", async () => {
      prismaMock.quickObservation.findMany.mockResolvedValue([]);

      hasPermissionsMock.mockResolvedValueOnce(true).mockResolvedValueOnce(false);
      await getQuickObservations();
      expect(prismaMock.quickObservation.findMany).toHaveBeenLastCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            deletedAt: null,
            status: "aprobado",
          }),
        }),
      );

      hasPermissionsMock.mockResolvedValueOnce(true).mockResolvedValueOnce(true);
      await getQuickObservations();
      const lastCall = prismaMock.quickObservation.findMany.mock.calls.at(-1)?.[0];
      expect(lastCall?.where).toEqual({ deletedAt: null });
    });

    it("QO-READ-03: getQuickObservation calls notFound() when observation is missing or non-approved for non-reviewer", async () => {
      hasPermissionsMock.mockResolvedValueOnce(true).mockResolvedValueOnce(false);
      prismaMock.quickObservation.findFirst.mockResolvedValueOnce(null);

      await expect(getQuickObservation(1)).rejects.toThrow(NEXT_NOT_FOUND_ERROR);
    });

    it("QO-READ-04: getQuickObservationFormData calls forbidden() when permissions are missing and returns catalog data on success", async () => {
      hasPermissionsMock.mockResolvedValueOnce(false);

      await expect(getQuickObservationFormData()).rejects.toThrow(NEXT_FORBIDDEN_ERROR);

      hasPermissionsMock.mockResolvedValueOnce(true);
      const result = await getQuickObservationFormData();

      expect(result.success).toBe(true);
    });
  });

  describe("reviewQuickObservation / approveQuickObservation / rejectQuickObservation", () => {
    it("QO-REVIEW-01: calls forbidden() when { 'quick-observation': ['review'] } permission is false", async () => {
      hasPermissionsMock.mockResolvedValue(false);

      await expect(reviewQuickObservation(1, "aprobado")).rejects.toThrow(NEXT_FORBIDDEN_ERROR);
    });

    it("QO-REVIEW-02: returns 'Observación rápida no encontrada' when missing", async () => {
      txMock.quickObservation.findUnique.mockResolvedValue(null);

      const result = await reviewQuickObservation(1, "aprobado");

      expect(result).toEqual({
        success: false,
        data: { message: "Observación rápida no encontrada", errors: [] },
      });
    });

    it("QO-REVIEW-03: returns 'Una observación eliminada no puede ser aprobada ni rechazada' when deleted", async () => {
      txMock.quickObservation.findUnique.mockResolvedValue(
        makeQuickObservationRow({ deletedAt: new Date() }),
      );

      const result = await reviewQuickObservation(1, "aprobado");

      expect(result).toEqual({
        success: false,
        data: {
          message: "Una observación eliminada no puede ser aprobada ni rechazada",
          errors: [],
        },
      });
    });

    it("QO-REVIEW-04: rejectQuickObservation returns 'No se puede rechazar una observación rápida vinculada a una acción vigente' when hasCurrentActionOrigin is true", async () => {
      txMock.quickObservation.findUnique.mockResolvedValue(makeQuickObservationRow());
      hasCurrentActionOriginMock.mockResolvedValue(true);

      const result = await rejectQuickObservation(1, "Motivo de rechazo");

      expect(result).toEqual({
        success: false,
        data: {
          message: "No se puede rechazar una observación rápida vinculada a una acción vigente",
          errors: [],
        },
      });
    });

    it("QO-REVIEW-05: approveQuickObservation and rejectQuickObservation update status, revalidate path, and return mapped observation", async () => {
      txMock.quickObservation.findUnique.mockResolvedValue(makeQuickObservationRow());
      txMock.quickObservation.update.mockResolvedValueOnce(
        makeQuickObservationRow({ status: "aprobado" }),
      );

      const approved = await approveQuickObservation(1);

      expect(approved.success).toBe(true);
      expect(revalidatePathMock).toHaveBeenCalledWith("/observaciones-rapidas");
      expect(revalidatePathMock).toHaveBeenCalledWith("/observaciones-rapidas/1");
      expect(revalidatePathMock).toHaveBeenCalledWith("/");

      txMock.quickObservation.update.mockResolvedValueOnce(
        makeQuickObservationRow({ status: "rechazado" }),
      );

      const rejected = await rejectQuickObservation(1, "Motivo de rechazo");

      expect(rejected.success).toBe(true);
    });

    it("QO-REVIEW-06: rejectQuickObservation requires non-empty review notes", async () => {
      const result = await rejectQuickObservation(1, "   ");

      expect(result).toEqual({
        success: false,
        data: {
          message: "Debe indicar el motivo del rechazo.",
          errors: [],
        },
      });
    });
  });

  describe("deleteQuickObservation", () => {
    it("QO-DEL-01: calls forbidden() when { 'quick-observation': ['delete'] } permission is false", async () => {
      hasPermissionsMock.mockResolvedValue(false);

      await expect(deleteQuickObservation(1)).rejects.toThrow(NEXT_FORBIDDEN_ERROR);
    });

    it("QO-DEL-02: returns 'No se puede eliminar una observación rápida vinculada a una acción vigente' when hasCurrentActionOrigin is true", async () => {
      hasCurrentActionOriginMock.mockResolvedValue(true);

      const result = await deleteQuickObservation(1);

      expect(result).toEqual({
        success: false,
        data: {
          message: "No se puede eliminar una observación rápida vinculada a una acción vigente",
          errors: [],
        },
      });
    });

    it("QO-DEL-03: soft-deletes observation, revalidates path, and returns success", async () => {
      txMock.quickObservation.update.mockResolvedValue(
        makeQuickObservationRow({ deletedAt: new Date(), deletedBy: 1 }),
      );

      const result = await deleteQuickObservation(1);

      expect(result.success).toBe(true);
      expect(txMock.quickObservation.update).toHaveBeenCalledTimes(1);
      expect(revalidatePathMock).toHaveBeenCalledWith("/observaciones-rapidas");
    });

    it("QO-DEL-04: returns 'Error al eliminar la observación rápida' on database error", async () => {
      prismaMock.$transaction.mockRejectedValueOnce(new Error("DB error"));

      const result = await deleteQuickObservation(1);

      expect(result).toEqual({
        success: false,
        data: {
          message: "Error al eliminar la observación rápida",
          errors: [expect.any(Error)],
        },
      });
    });
  });
});

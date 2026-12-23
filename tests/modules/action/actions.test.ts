import { beforeEach, describe, expect, it, vi } from "vitest";

import { NEXT_FORBIDDEN_ERROR, NEXT_NOT_FOUND_ERROR, createMockUser } from "../../helpers/fixtures";

const {
  prismaMock,
  txMock,
  getCurrentUserMock,
  hasPermissionsMock,
  revalidatePathMock,
  deleteFileIfUnreferencedMock,
} = vi.hoisted(() => {
  const tx = {
    action: {
      create: vi.fn(),
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      findUniqueOrThrow: vi.fn(),
      delete: vi.fn(),
    },
    actionVersion: {
      create: vi.fn(),
      deleteMany: vi.fn(),
    },
    actionState: {
      create: vi.fn(),
      deleteMany: vi.fn(),
    },
    employee: {
      findMany: vi.fn(),
    },
    incident: {
      findMany: vi.fn(),
    },
    quickObservation: {
      count: vi.fn(),
    },
    bosEvaluation: {
      findMany: vi.fn(),
    },
    file: {
      count: vi.fn(),
    },
  };

  return {
    txMock: tx,
    prismaMock: {
      $transaction: vi.fn(async (fn: (client: typeof tx) => Promise<unknown>) => fn(tx)),
      action: {
        findMany: vi.fn(),
        findUnique: vi.fn(),
      },
      employee: {
        findMany: vi.fn(),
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
      file: {
        findMany: vi.fn(),
      },
    },
    getCurrentUserMock: vi.fn(),
    hasPermissionsMock: vi.fn(),
    revalidatePathMock: vi.fn(),
    deleteFileIfUnreferencedMock: vi.fn(),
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

vi.mock("@/modules/file/storage", () => ({
  deleteFileIfUnreferenced: deleteFileIfUnreferencedMock,
}));

import { createAction } from "@/modules/action/actions/create";
import { deleteAction } from "@/modules/action/actions/delete";
import {
  getActionModificationHistory,
  getActionStateHistory,
} from "@/modules/action/actions/history";
import { getAction, getActions } from "@/modules/action/actions/read";
import { reviewAction } from "@/modules/action/actions/review";
import { submitAction } from "@/modules/action/actions/submit";
import { updateAction } from "@/modules/action/actions/update";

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
        dueDate: new Date("2026-12-20T12:00:00-03:00"),
        updatedAt: new Date("2026-03-15T10:00:00.000Z"),
        updatedBy: 1,
        updater: { id: 1, name: "User 1", roles: [] },
        responsibles: [{ id: 1, name: "User 1", roles: [] }],
        incidents: [
          {
            id: 10,
            versions: [
              {
                id: 100,
                code: "26.03.15_TBAR(A)T",
                description: "Near miss",
                active: true,
                involvedEmployees: [],
                involvedExternalPeople: [],
              },
            ],
          },
        ],
        quickObservations: [],
        bosEvaluations: [],
        attachments: [],
      },
    ],
    states: [
      {
        id: 20,
        actionId: 1,
        state: "abierta" as const,
        notes: null,
        updatedAt: new Date("2026-03-15T10:00:00.000Z"),
        updatedBy: 1,
        updater: { id: 1, name: "User 1", roles: [] },
        attachments: [],
      },
    ],
    ...overrides,
  };
}

describe("action server actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    txMock.action.findUnique.mockReset();
    txMock.action.findUniqueOrThrow.mockReset();
    hasPermissionsMock.mockReset();
    getCurrentUserMock.mockReset();
    getCurrentUserMock.mockResolvedValue(createMockUser({ id: 1 }));
    hasPermissionsMock.mockResolvedValue(true);
    prismaMock.employee.findMany.mockResolvedValue([{ id: 1, supervisorId: 2 }]);
    prismaMock.incident.findMany.mockResolvedValue([{ id: 10, versions: [{ active: true }] }]);
    prismaMock.quickObservation.findMany.mockResolvedValue([]);
    prismaMock.file.findMany.mockResolvedValue([]);
    txMock.employee.findMany.mockResolvedValue([{ id: 1 }]);
    txMock.incident.findMany.mockResolvedValue([{ id: 10 }]);
    txMock.quickObservation.count.mockResolvedValue(0);
    txMock.file.count.mockResolvedValue(0);
    txMock.action.findFirst.mockResolvedValue(null);
    deleteFileIfUnreferencedMock.mockReset();
    deleteFileIfUnreferencedMock.mockResolvedValue(false);
  });

  describe("createAction", () => {
    it("ACT-CREATE-01: calls forbidden() without { action: ['create'] } permission", async () => {
      hasPermissionsMock.mockResolvedValue(false);

      await expect(
        createAction({
          description: "Install guard",
          responsibleIds: [1],
          incidentIds: [10],
          quickObservationIds: [],
          attachmentIds: [],
        }),
      ).rejects.toThrow(NEXT_FORBIDDEN_ERROR);
    });

    it("ACT-CREATE-02: returns ZodError or ActionRuleError message on validation/relation failure", async () => {
      const zodRes = await createAction({
        description: "",
        responsibleIds: [1],
        incidentIds: [10],
        quickObservationIds: [],
        bosEvaluationIds: [],
        attachmentIds: [],
      });
      expect(zodRes.success).toBe(false);

      prismaMock.employee.findMany.mockResolvedValueOnce([]);
      const ruleRes = await createAction({
        description: "Install guard",
        dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
        responsibleIds: [1],
        incidentIds: [10],
        quickObservationIds: [],
        bosEvaluationIds: [],
        attachmentIds: [],
      });
      expect(ruleRes).toEqual({
        success: false,
        data: {
          message: "Todos los responsables deben ser empleados internos activos",
          errors: [],
        },
      });
    });

    it("ACT-CREATE-03: creates action with 'abierta' state, revalidates paths, and returns ActionWithDetails", async () => {
      txMock.action.create.mockResolvedValue(makeActionRow());

      const result = await createAction({
        description: "Install guard",
        dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
        responsibleIds: [1],
        incidentIds: [10],
        quickObservationIds: [],
        bosEvaluationIds: [],
        attachmentIds: [],
      });

      expect(result.success).toBe(true);
      expect(revalidatePathMock).toHaveBeenCalledWith("/acciones");
      expect(revalidatePathMock).toHaveBeenCalledWith("/");
    });

    it("ACT-CREATE-04: creates action linked to multiple BOS evaluations and rejects missing BOS IDs", async () => {
      prismaMock.bosEvaluation.findMany.mockResolvedValueOnce([{ id: 1 }, { id: 2 }]);
      txMock.action.create.mockResolvedValue(makeActionRow());

      const okRes = await createAction({
        description: "Reinforce PPE",
        dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
        responsibleIds: [1],
        incidentIds: [],
        quickObservationIds: [],
        bosEvaluationIds: [1, 2],
        attachmentIds: [],
      });

      expect(okRes.success).toBe(true);

      prismaMock.bosEvaluation.findMany.mockResolvedValueOnce([{ id: 1 }]);
      const badRes = await createAction({
        description: "Reinforce PPE",
        dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
        responsibleIds: [1],
        incidentIds: [],
        quickObservationIds: [],
        bosEvaluationIds: [1, 999],
        attachmentIds: [],
      });

      expect(badRes.success).toBe(false);
    });

    it("ACT-CREATE-05: persists dueDate in ActionVersion when creating an action", async () => {
      const dueDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
      txMock.action.create.mockResolvedValueOnce(makeActionRow());

      const result = await createAction({
        description: "Install guard",
        dueDate,
        responsibleIds: [1],
        incidentIds: [10],
        quickObservationIds: [],
        bosEvaluationIds: [],
        attachmentIds: [],
      });

      expect(result.success).toBe(true);
      expect(txMock.action.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            versions: {
              create: expect.objectContaining({
                dueDate,
              }),
            },
          }),
        }),
      );
    });
  });

  describe("getActions & getAction", () => {
    it("ACT-READ-01: getActions calls forbidden() without { action: ['read'] } permission", async () => {
      hasPermissionsMock.mockResolvedValue(false);

      await expect(getActions()).rejects.toThrow(NEXT_FORBIDDEN_ERROR);
    });

    it("ACT-READ-02: getActions applies visibility rules and filters (state, assignedToMe, search)", async () => {
      hasPermissionsMock
        .mockResolvedValueOnce(true) // read
        .mockResolvedValueOnce(false); // review

      prismaMock.employee.findMany.mockResolvedValue([
        { id: 1, supervisorId: 2 },
        { id: 2, supervisorId: null },
        { id: 99, supervisorId: null },
      ]);
      prismaMock.action.findMany.mockResolvedValue([
        makeActionRow({
          id: 1,
          code: "AC-2026-000001",
          versions: [
            {
              ...makeActionRow().versions[0],
              responsibles: [{ id: 1, name: "User 1", roles: [] }],
            },
          ],
          states: [{ ...makeActionRow().states[0], state: "abierta" }],
        }),
        makeActionRow({
          id: 2,
          code: "AC-2026-000002",
          versions: [
            {
              ...makeActionRow().versions[0],
              responsibles: [{ id: 99, name: "User 99", roles: [] }],
            },
          ],
          states: [{ ...makeActionRow().states[0], state: "abierta" }],
        }),
        makeActionRow({
          id: 3,
          code: "AC-2026-000003",
          versions: [
            {
              ...makeActionRow().versions[0],
              responsibles: [{ id: 99, name: "User 99", roles: [] }],
            },
          ],
          states: [{ ...makeActionRow().states[0], state: "aprobada" }],
        }),
      ]);

      const result = await getActions({ assignedToMe: true });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.map((a) => a.id)).toEqual([1]);
      }
    });

    it("ACT-READ-03: getAction calls notFound() when action is missing or not visible to user", async () => {
      prismaMock.action.findUnique.mockResolvedValueOnce(null);

      await expect(getAction(999)).rejects.toThrow(NEXT_NOT_FOUND_ERROR);
    });
  });

  describe("updateAction", () => {
    it("ACT-UPDATE-01: calls forbidden() when non-update user changes scope fields or is not a non-HSE responsible", async () => {
      hasPermissionsMock
        .mockResolvedValueOnce(true) // read
        .mockResolvedValueOnce(false) // update
        .mockResolvedValueOnce(false); // review

      txMock.action.findUnique.mockResolvedValue(makeActionRow());

      await expect(updateAction(1, { description: "New scope" })).rejects.toThrow(
        NEXT_FORBIDDEN_ERROR,
      );
    });

    it("ACT-UPDATE-02: returns ActionRuleError when action is missing or state is 'en_revision' / 'aprobada'", async () => {
      txMock.action.findUnique.mockResolvedValueOnce(null);

      const missingRes = await updateAction(1, { description: "New" });
      expect(missingRes.success).toBe(false);

      txMock.action.findUnique.mockResolvedValueOnce(
        makeActionRow({
          states: [{ ...makeActionRow().states[0], state: "en_revision" }],
        }),
      );

      const invalidStateRes = await updateAction(1, { description: "New" });
      expect(invalidStateRes).toEqual({
        success: false,
        data: {
          message: "La acción solo puede modificarse si está abierta o rechazada",
          errors: [],
        },
      });
    });

    it("ACT-UPDATE-03: creates new version, revalidates paths, and returns updated ActionWithDetails", async () => {
      txMock.action.findUnique.mockResolvedValueOnce(makeActionRow());
      txMock.action.findUniqueOrThrow.mockResolvedValueOnce(makeActionRow());
      txMock.actionVersion.create.mockResolvedValue({ id: 11 });

      const result = await updateAction(1, { description: "Updated guard" });

      expect(result.success).toBe(true);
      expect(txMock.actionVersion.create).toHaveBeenCalledTimes(1);
      expect(revalidatePathMock).toHaveBeenCalledWith("/acciones");
      expect(revalidatePathMock).toHaveBeenCalledWith("/acciones/1");
      expect(revalidatePathMock).toHaveBeenCalledWith("/");
    });

    it("ACT-UPDATE-04: blocks non-update responsible from changing dueDate, rejects past dueDate changes, and preserves past dueDate when unchanged", async () => {
      const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
      const pastDate = new Date("2025-01-01T12:00:00-03:00");

      // 1. Responsible without action:update cannot change dueDate
      hasPermissionsMock
        .mockResolvedValueOnce(true) // read
        .mockResolvedValueOnce(false) // update
        .mockResolvedValueOnce(false); // review

      await expect(updateAction(1, { dueDate: tomorrow })).rejects.toThrow(NEXT_FORBIDDEN_ERROR);

      // 2. Authorized user cannot change dueDate to a past date
      hasPermissionsMock.mockResolvedValue(true);
      txMock.action.findUnique.mockResolvedValueOnce(makeActionRow());

      const pastRes = await updateAction(1, { dueDate: pastDate });
      expect(pastRes).toEqual({
        success: false,
        data: {
          message: "La fecha de vencimiento debe ser hoy o posterior",
          errors: [],
        },
      });

      // 3. Authorized user can update description without changing existing past dueDate
      const overdueRow = makeActionRow({
        versions: [{ ...makeActionRow().versions[0], dueDate: pastDate }],
      });
      txMock.action.findUnique.mockResolvedValueOnce(overdueRow);
      txMock.action.findUniqueOrThrow.mockResolvedValueOnce(overdueRow);
      txMock.actionVersion.create.mockResolvedValue({ id: 12 });

      const keepPastRes = await updateAction(1, { description: "Updated description" });
      expect(keepPastRes.success).toBe(true);
      expect(txMock.actionVersion.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            dueDate: pastDate,
          }),
        }),
      );
    });

    it("ACT-UPD-06: cleans up unreferenced removed attachments after update", async () => {
      const existing = makeActionRow();
      existing.versions[0].attachments = [{ id: 101 }, { id: 102 }] as never;
      txMock.action.findUnique.mockResolvedValueOnce(existing);
      txMock.action.findUniqueOrThrow.mockResolvedValueOnce(makeActionRow());
      prismaMock.file.findMany.mockResolvedValueOnce([{ id: 102 }]);

      const result = await updateAction(1, { attachmentIds: [102] });

      expect(result.success).toBe(true);
      expect(deleteFileIfUnreferencedMock).toHaveBeenCalledTimes(1);
      expect(deleteFileIfUnreferencedMock).toHaveBeenCalledWith(101);
    });
  });

  describe("submitAction", () => {
    it("ACT-SUBMIT-01: calls forbidden() without { action: ['submit'] } or when user is not a responsible", async () => {
      hasPermissionsMock.mockResolvedValueOnce(false);

      await expect(submitAction(1, {})).rejects.toThrow(NEXT_FORBIDDEN_ERROR);

      hasPermissionsMock.mockResolvedValueOnce(true);
      getCurrentUserMock.mockResolvedValueOnce(createMockUser({ id: 99 }));
      txMock.action.findUnique.mockResolvedValueOnce(makeActionRow());

      await expect(submitAction(1, {})).rejects.toThrow(NEXT_FORBIDDEN_ERROR);
    });

    it("ACT-SUBMIT-02: returns ActionRuleError for invalid state or missing notes on 'rechazada' resubmit", async () => {
      txMock.action.findUnique.mockResolvedValueOnce(
        makeActionRow({
          states: [{ ...makeActionRow().states[0], state: "aprobada" }],
        }),
      );

      const invalidState = await submitAction(1, {});
      expect(invalidState).toEqual({
        success: false,
        data: {
          message: "Solo se pueden enviar a revisión acciones abiertas o rechazadas",
          errors: [],
        },
      });

      txMock.action.findUnique.mockResolvedValueOnce(
        makeActionRow({
          states: [{ ...makeActionRow().states[0], state: "rechazada" }],
        }),
      );

      const missingNotes = await submitAction(1, { notes: "   " });
      expect(missingNotes).toEqual({
        success: false,
        data: {
          message: "Debe indicar qué se corrigió antes de reenviar una acción rechazada",
          errors: [],
        },
      });
    });

    it("ACT-SUBMIT-03: creates 'en_revision' state and revalidates paths", async () => {
      txMock.action.findUnique.mockResolvedValueOnce(makeActionRow());
      txMock.action.findUniqueOrThrow.mockResolvedValueOnce(makeActionRow());
      txMock.actionState.create.mockResolvedValue({ id: 21 });

      const result = await submitAction(1, { notes: "Ready" });

      expect(result.success).toBe(true);
      expect(txMock.actionState.create).toHaveBeenCalledTimes(1);
      expect(revalidatePathMock).toHaveBeenCalledWith("/acciones");
      expect(revalidatePathMock).toHaveBeenCalledWith("/acciones/1");
    });
  });

  describe("reviewAction", () => {
    it("ACT-REVIEW-01: calls forbidden() without { action: ['review'] } permission", async () => {
      hasPermissionsMock.mockResolvedValue(false);

      await expect(reviewAction(1, { state: "aprobada" })).rejects.toThrow(NEXT_FORBIDDEN_ERROR);
    });

    it("ACT-REVIEW-02: returns ActionRuleError when rejecting without notes or when state is not 'en_revision'", async () => {
      const noNotes = await reviewAction(1, { state: "rechazada", notes: "" });
      expect(noNotes).toEqual({
        success: false,
        data: {
          message: "Debe indicar las observaciones del rechazo",
          errors: [],
        },
      });

      txMock.action.findUnique.mockResolvedValueOnce(
        makeActionRow({
          states: [{ ...makeActionRow().states[0], state: "abierta" }],
        }),
      );

      const notInReview = await reviewAction(1, { state: "aprobada" });
      expect(notInReview).toEqual({
        success: false,
        data: {
          message: "Solo se pueden evaluar acciones en revisión",
          errors: [],
        },
      });
    });

    it("ACT-REVIEW-03: creates 'aprobada' or 'rechazada' state and revalidates paths", async () => {
      txMock.action.findUnique.mockResolvedValueOnce(
        makeActionRow({
          states: [{ ...makeActionRow().states[0], state: "en_revision" }],
        }),
      );
      txMock.action.findUniqueOrThrow.mockResolvedValueOnce(
        makeActionRow({
          states: [{ ...makeActionRow().states[0], state: "aprobada" }],
        }),
      );
      txMock.actionState.create.mockResolvedValue({ id: 22 });

      const result = await reviewAction(1, { state: "aprobada" });

      expect(result.success).toBe(true);
      expect(txMock.actionState.create).toHaveBeenCalledTimes(1);
      expect(revalidatePathMock).toHaveBeenCalledWith("/acciones");
      expect(revalidatePathMock).toHaveBeenCalledWith("/acciones/1");
    });
  });

  describe("deleteAction", () => {
    it("ACT-DEL-01: calls forbidden() without { action: ['delete'] } permission", async () => {
      hasPermissionsMock.mockResolvedValue(false);

      await expect(deleteAction(1)).rejects.toThrow(NEXT_FORBIDDEN_ERROR);
    });

    it("ACT-DEL-02: returns ActionRuleError when action is missing or state is not 'abierta'", async () => {
      txMock.action.findUnique.mockResolvedValueOnce(null);
      const missing = await deleteAction(1);
      expect(missing.success).toBe(false);

      txMock.action.findUnique.mockResolvedValueOnce(
        makeActionRow({
          states: [{ ...makeActionRow().states[0], state: "en_revision" }],
        }),
      );
      const wrongState = await deleteAction(1);
      expect(wrongState).toEqual({
        success: false,
        data: {
          message: "Solo se pueden eliminar acciones que estén abiertas",
          errors: [],
        },
      });
    });

    it("ACT-DEL-03: deletes states, versions, and action, and revalidates paths", async () => {
      txMock.action.findUnique.mockResolvedValueOnce(makeActionRow());

      const result = await deleteAction(1);

      expect(result.success).toBe(true);
      expect(txMock.actionState.deleteMany).toHaveBeenCalledTimes(1);
      expect(txMock.actionVersion.deleteMany).toHaveBeenCalledTimes(1);
      expect(txMock.action.delete).toHaveBeenCalledTimes(1);
      expect(revalidatePathMock).toHaveBeenCalledWith("/acciones");
      expect(revalidatePathMock).toHaveBeenCalledWith("/");
    });

    it("ACT-DEL-04: cleans up unreferenced attachments from deleted action versions and states", async () => {
      const existing = makeActionRow();
      existing.versions[0].attachments = [{ id: 201 }] as never;
      existing.states[0].attachments = [{ id: 202 }] as never;
      txMock.action.findUnique.mockResolvedValueOnce(existing);

      const result = await deleteAction(1);

      expect(result.success).toBe(true);
      expect(deleteFileIfUnreferencedMock).toHaveBeenCalledTimes(2);
      expect(deleteFileIfUnreferencedMock).toHaveBeenCalledWith(201);
      expect(deleteFileIfUnreferencedMock).toHaveBeenCalledWith(202);
    });
  });

  describe("getActionStateHistory & getActionModificationHistory", () => {
    it("ACT-HIST-01: getActionStateHistory calls notFound() when action is missing or not visible, and returns states on success", async () => {
      prismaMock.action.findUnique.mockResolvedValueOnce(null);

      await expect(getActionStateHistory(99)).rejects.toThrow(NEXT_NOT_FOUND_ERROR);

      prismaMock.action.findUnique.mockResolvedValueOnce(makeActionRow());

      const result = await getActionStateHistory(1);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toHaveLength(1);
      }
    });

    it("ACT-HIST-02: getActionModificationHistory calls notFound() when user lacks history permission and is not in hierarchy, and returns mapped versions on success", async () => {
      hasPermissionsMock
        .mockResolvedValueOnce(true) // read
        .mockResolvedValueOnce(false); // history

      getCurrentUserMock.mockResolvedValueOnce(createMockUser({ id: 99 }));
      prismaMock.action.findUnique.mockResolvedValueOnce(makeActionRow());

      await expect(getActionModificationHistory(1)).rejects.toThrow(NEXT_NOT_FOUND_ERROR);

      hasPermissionsMock.mockResolvedValue(true);
      getCurrentUserMock.mockResolvedValue(createMockUser({ id: 1 }));
      prismaMock.action.findUnique.mockResolvedValueOnce(makeActionRow());

      const result = await getActionModificationHistory(1);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toHaveLength(1);
      }
    });
  });
});

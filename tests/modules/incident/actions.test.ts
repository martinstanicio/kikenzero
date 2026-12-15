import { beforeEach, describe, expect, it, vi } from "vitest";

import { NEXT_FORBIDDEN_ERROR, NEXT_NOT_FOUND_ERROR, createMockUser } from "../../helpers/fixtures";

const {
  prismaMock,
  txMock,
  getCurrentUserMock,
  hasPermissionsMock,
  revalidatePathMock,
  hasCurrentActionOriginMock,
  deleteFileIfUnreferencedMock,
  catalogMocks,
} = vi.hoisted(() => {
  const tx = {
    incident: {
      create: vi.fn(),
      findUnique: vi.fn(),
    },
    incidentVersion: {
      create: vi.fn(),
    },
  };

  return {
    txMock: tx,
    prismaMock: {
      $transaction: vi.fn(async (fn: (client: typeof tx) => Promise<unknown>) => fn(tx)),
      incident: {
        findMany: vi.fn(),
        findUnique: vi.fn(),
      },
      incidentVersion: {
        findFirst: vi.fn(),
        findMany: vi.fn(),
      },
      severityVersion: {
        findFirst: vi.fn(),
      },
    },
    getCurrentUserMock: vi.fn(),
    hasPermissionsMock: vi.fn(),
    revalidatePathMock: vi.fn(),
    hasCurrentActionOriginMock: vi.fn(),
    deleteFileIfUnreferencedMock: vi.fn().mockResolvedValue(false),
    catalogMocks: {
      getClassifications: vi.fn(),
      getDegreeOfInjuries: vi.fn(),
      getDepartments: vi.fn(),
      getEmployees: vi.fn(),
      getEmploymentTypes: vi.fn(),
      getExternalPeople: vi.fn(),
      getFiles: vi.fn(),
      getJobTypes: vi.fn(),
      getOperationProcedures: vi.fn(),
      getSeverities: vi.fn(),
      getShopAxes: vi.fn(),
      getWorkClassifications: vi.fn(),
      getWorkFrequencies: vi.fn(),
      getYokotenRanks: vi.fn(),
    },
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

vi.mock("@/modules/classification/actions/read", () => ({
  getClassifications: catalogMocks.getClassifications,
}));
vi.mock("@/modules/degree-of-injury/actions/read", () => ({
  getDegreeOfInjuries: catalogMocks.getDegreeOfInjuries,
}));
vi.mock("@/modules/department/actions/read", () => ({
  getDepartments: catalogMocks.getDepartments,
}));
vi.mock("@/modules/employee/actions/read", () => ({
  getEmployees: catalogMocks.getEmployees,
}));
vi.mock("@/modules/employment-type/actions/read", () => ({
  getEmploymentTypes: catalogMocks.getEmploymentTypes,
}));
vi.mock("@/modules/external-person/actions/read", () => ({
  getExternalPeople: catalogMocks.getExternalPeople,
}));
vi.mock("@/modules/file/actions/read", () => ({
  getFiles: catalogMocks.getFiles,
}));
vi.mock("@/modules/file/storage", () => ({
  deleteFileIfUnreferenced: deleteFileIfUnreferencedMock,
}));
vi.mock("@/modules/job-type/actions/read", () => ({
  getJobTypes: catalogMocks.getJobTypes,
}));
vi.mock("@/modules/operation-procedure/actions/read", () => ({
  getOperationProcedures: catalogMocks.getOperationProcedures,
}));
vi.mock("@/modules/severity/actions/read", () => ({
  getSeverities: catalogMocks.getSeverities,
}));
vi.mock("@/modules/shop-axis/actions/read", () => ({
  getShopAxes: catalogMocks.getShopAxes,
}));
vi.mock("@/modules/work-classification/actions/read", () => ({
  getWorkClassifications: catalogMocks.getWorkClassifications,
}));
vi.mock("@/modules/work-frequency/actions/read", () => ({
  getWorkFrequencies: catalogMocks.getWorkFrequencies,
}));
vi.mock("@/modules/yokoten-rank/actions/read", () => ({
  getYokotenRanks: catalogMocks.getYokotenRanks,
}));

import { createIncident } from "@/modules/incident/actions/create";
import { deactivateIncident } from "@/modules/incident/actions/deactivate";
import { getIncidentVersions } from "@/modules/incident/actions/history";
import { reactivateIncident } from "@/modules/incident/actions/reactivate";
import { getIncident, getIncidentFormData, getIncidents } from "@/modules/incident/actions/read";
import { updateIncident } from "@/modules/incident/actions/update";
import type { IncidentForm } from "@/modules/incident/types";

function makeValidIncidentForm(overrides: Partial<IncidentForm> = {}): IncidentForm {
  return {
    type: "T",
    description: "Forklift near miss",
    incidentDateTime: new Date("2026-03-15T10:30:00.000Z"),
    location: "Warehouse",
    area: "Dock 1",
    departmentId: 1,
    managerId: 2,
    machineEquipment: "Forklift #4",
    workstationName: "Loading Dock",
    severityId: 1,
    shopAxisId: 1,
    operationProcedureId: 1,
    workClassificationId: 1,
    degreeOfInjuryId: 1,
    yokotenRankId: 1,
    employmentTypeId: 1,
    workFrequencyId: 1,
    jobTypeId: 1,
    isGrabable: false,
    isPrivacyCase: false,
    isOffsite: false,
    involvedEmployeesIds: [],
    witnessEmployeesIds: [],
    involvedExternalPeopleIds: [],
    witnessExternalPeopleIds: [],
    classificationsIds: [],
    attachmentsIds: [],
    ...overrides,
  };
}

function makeVersionRow(overrides: Record<string, unknown> = {}) {
  return {
    id: 10,
    incidentId: 1,
    code: "26.03.15_TBAR(A)T",
    type: "T" as const,
    description: "Forklift near miss",
    incidentDateTime: new Date("2026-03-15T10:30:00.000Z"),
    location: "Warehouse",
    area: "Dock 1",
    departmentId: 1,
    managerId: 2,
    machineEquipment: "Forklift #4",
    workstationName: "Loading Dock",
    severityId: 1,
    shopAxisId: 1,
    operationProcedureId: 1,
    workClassificationId: 1,
    degreeOfInjuryId: 1,
    yokotenRankId: 1,
    employmentTypeId: 1,
    workFrequencyId: 1,
    jobTypeId: 1,
    isGrabable: false,
    isPrivacyCase: false,
    isOffsite: false,
    active: true,
    updatedAt: new Date("2026-03-15T11:00:00.000Z"),
    updatedBy: 1,
    involvedEmployees: [],
    witnessEmployees: [],
    involvedExternalPeople: [],
    witnessExternalPeople: [],
    classifications: [],
    attachments: [],
    department: { id: 1, versions: [] },
    severity: null,
    shopAxis: null,
    operationProcedure: null,
    workClassification: null,
    degreeOfInjury: null,
    yokotenRank: null,
    employmentType: null,
    workFrequency: null,
    jobType: null,
    updater: { id: 1, name: "User 1", roles: [] },
    manager: { id: 2, name: "Manager 2", roles: [] },
    ...overrides,
  };
}

describe("incident actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getCurrentUserMock.mockResolvedValue(createMockUser({ id: 1 }));
    hasPermissionsMock.mockResolvedValue(true);
    hasCurrentActionOriginMock.mockResolvedValue(false);
    deleteFileIfUnreferencedMock.mockResolvedValue(false);
    prismaMock.severityVersion.findFirst.mockResolvedValue({ code: "A" });
    prismaMock.incidentVersion.findMany.mockResolvedValue([]);
    Object.values(catalogMocks).forEach((mockFn) => {
      mockFn.mockResolvedValue({ success: true, data: [] });
    });
  });

  describe("createIncident", () => {
    it("INC-CREATE-01: calls forbidden() when { incident: ['create'] } permission is false", async () => {
      hasPermissionsMock.mockResolvedValue(false);

      await expect(createIncident(makeValidIncidentForm())).rejects.toThrow(NEXT_FORBIDDEN_ERROR);
    });

    it("INC-CREATE-02: returns ZodError response for invalid input", async () => {
      const result = await createIncident({
        ...makeValidIncidentForm(),
        description: "",
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.data.message).toBe("La descripción es obligatoria");
      }
    });

    it("INC-CREATE-03: creates incident and version in transaction, revalidates paths, and returns success", async () => {
      const createdVersion = makeVersionRow();
      txMock.incident.create.mockResolvedValue({ id: 1 });
      txMock.incidentVersion.create.mockResolvedValue(createdVersion);

      const result = await createIncident(makeValidIncidentForm());

      expect(result.success).toBe(true);
      expect(txMock.incident.create).toHaveBeenCalledWith({ data: {} });
      expect(txMock.incidentVersion.create).toHaveBeenCalledTimes(1);
      expect(revalidatePathMock).toHaveBeenCalledWith("/incidentes");
      expect(revalidatePathMock).toHaveBeenCalledWith("/");
    });

    it("INC-CREATE-04: returns 'Error al crear el incidente' when transaction throws", async () => {
      prismaMock.$transaction.mockRejectedValueOnce(new Error("DB down"));

      const result = await createIncident(makeValidIncidentForm());

      expect(result).toEqual({
        success: false,
        data: {
          message: "Error al crear el incidente",
          errors: [expect.any(Error)],
        },
      });
    });
  });

  describe("getIncidents", () => {
    it("INC-READ-01: calls forbidden() when { incident: ['read'] } permission is false", async () => {
      hasPermissionsMock.mockResolvedValue(false);

      await expect(getIncidents()).rejects.toThrow(NEXT_FORBIDDEN_ERROR);
    });

    it("INC-READ-02: filters out inactive incidents and sorts active ones by incidentDateTime descending", async () => {
      const older = makeVersionRow({
        incidentId: 1,
        incidentDateTime: new Date("2026-03-10T10:00:00.000Z"),
        active: true,
      });
      const newer = makeVersionRow({
        incidentId: 2,
        incidentDateTime: new Date("2026-03-15T10:00:00.000Z"),
        active: true,
      });
      const inactive = makeVersionRow({
        incidentId: 3,
        incidentDateTime: new Date("2026-03-20T10:00:00.000Z"),
        active: false,
      });

      prismaMock.incident.findMany.mockResolvedValue([
        { id: 1, versions: [older] },
        { id: 2, versions: [newer] },
        { id: 3, versions: [inactive] },
        { id: 4, versions: [] },
      ]);

      const result = await getIncidents();

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toHaveLength(2);
        expect(result.data[0]?.id).toBe(2);
        expect(result.data[1]?.id).toBe(1);
      }
    });

    it("INC-READ-03: returns 'Error al obtener los incidentes' on database error", async () => {
      prismaMock.incident.findMany.mockRejectedValueOnce(new Error("DB error"));

      const result = await getIncidents();

      expect(result).toEqual({
        success: false,
        data: {
          message: "Error al obtener los incidentes",
          errors: [expect.any(Error)],
        },
      });
    });
  });

  describe("getIncident", () => {
    it("INC-READ-04: calls notFound() when code does not match or incident has no version", async () => {
      prismaMock.incidentVersion.findFirst.mockResolvedValueOnce(null);

      await expect(getIncident("MISSING")).rejects.toThrow(NEXT_NOT_FOUND_ERROR);

      prismaMock.incidentVersion.findFirst.mockResolvedValueOnce({ incidentId: 1 });
      prismaMock.incident.findUnique.mockResolvedValueOnce({ id: 1, versions: [] });

      await expect(getIncident("26.03.15_TBAR(A)T")).rejects.toThrow(NEXT_NOT_FOUND_ERROR);
    });

    it("INC-READ-05: returns mapped IncidentWithDetails on success", async () => {
      prismaMock.incidentVersion.findFirst.mockResolvedValueOnce({ incidentId: 1 });
      prismaMock.incident.findUnique.mockResolvedValueOnce({
        id: 1,
        versions: [makeVersionRow()],
      });

      const result = await getIncident("26.03.15_TBAR(A)T");

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.id).toBe(1);
        expect(result.data.code).toBe("26.03.15_TBAR(A)T");
      }
    });
  });

  describe("getIncidentFormData", () => {
    it("INC-READ-06: calls forbidden() when user lacks create/update or any catalog read permission", async () => {
      hasPermissionsMock.mockResolvedValue(false);

      await expect(getIncidentFormData()).rejects.toThrow(NEXT_FORBIDDEN_ERROR);
    });

    it("INC-READ-07: returns first failed catalog response or all 14 catalog lists on success", async () => {
      catalogMocks.getDepartments.mockResolvedValueOnce({
        success: false,
        data: { message: "Dept error", errors: [] },
      });

      const failedResult = await getIncidentFormData();

      expect(failedResult).toEqual({
        success: false,
        data: { message: "Dept error", errors: [] },
      });

      const okResult = await getIncidentFormData();

      expect(okResult.success).toBe(true);
    });
  });

  describe("updateIncident", () => {
    it("INC-UPDATE-01: calls forbidden() when { incident: ['update'] } permission is false", async () => {
      hasPermissionsMock.mockResolvedValue(false);

      await expect(updateIncident(1, makeValidIncidentForm())).rejects.toThrow(
        NEXT_FORBIDDEN_ERROR,
      );
    });

    it("INC-UPDATE-02: returns 'Incidente no encontrado' when incident is missing", async () => {
      txMock.incident.findUnique.mockResolvedValue(null);

      const result = await updateIncident(1, makeValidIncidentForm());

      expect(result).toEqual({
        success: false,
        data: { message: "Incidente no encontrado", errors: [] },
      });
    });

    it("INC-UPDATE-03: returns 'No se puede modificar un incidente desactivado' when latest version is inactive", async () => {
      txMock.incident.findUnique.mockResolvedValue({
        id: 1,
        versions: [makeVersionRow({ active: false })],
      });

      const result = await updateIncident(1, makeValidIncidentForm());

      expect(result).toEqual({
        success: false,
        data: {
          message: "No se puede modificar un incidente desactivado",
          errors: [],
        },
      });
    });

    it("INC-UPDATE-04: returns existing incident without creating a version when hasIncidentChanges is false", async () => {
      txMock.incident.findUnique.mockResolvedValue({
        id: 1,
        versions: [makeVersionRow()],
      });

      const result = await updateIncident(1, makeValidIncidentForm());

      expect(result.success).toBe(true);
      expect(txMock.incidentVersion.create).not.toHaveBeenCalled();
      expect(revalidatePathMock).not.toHaveBeenCalled();
    });

    it("INC-UPDATE-05: keeps existing code when date, severityId, and type do not change", async () => {
      txMock.incident.findUnique.mockResolvedValue({
        id: 1,
        versions: [makeVersionRow()],
      });
      txMock.incidentVersion.create.mockResolvedValue(
        makeVersionRow({ description: "Updated description" }),
      );

      const result = await updateIncident(
        1,
        makeValidIncidentForm({ description: "Updated description" }),
      );

      expect(result.success).toBe(true);
      expect(prismaMock.severityVersion.findFirst).not.toHaveBeenCalled();
      expect(txMock.incidentVersion.create).toHaveBeenCalledTimes(1);
    });

    it("INC-UPDATE-06: generates new code and revalidates both old and new code paths when code inputs change", async () => {
      txMock.incident.findUnique.mockResolvedValue({
        id: 1,
        versions: [makeVersionRow({ code: "26.03.15_TBAR(A)T" })],
      });
      prismaMock.severityVersion.findFirst.mockResolvedValue({ code: "B" });
      txMock.incidentVersion.create.mockResolvedValue(
        makeVersionRow({ code: "26.03.15_TBAR(B)T", severityId: 2 }),
      );

      const result = await updateIncident(1, makeValidIncidentForm({ severityId: 2 }));

      expect(result.success).toBe(true);
      expect(revalidatePathMock).toHaveBeenCalledWith("/incidentes");
      expect(revalidatePathMock).toHaveBeenCalledWith("/");
      expect(revalidatePathMock).toHaveBeenCalledWith("/incidentes/26.03.15_TBAR(A)T");
      expect(revalidatePathMock).toHaveBeenCalledWith("/incidentes/26.03.15_TBAR(B)T");
    });

    it("INC-UPDATE-07: calls deleteFileIfUnreferenced for removed attachment IDs, not retained IDs, and not when there are no changes", async () => {
      txMock.incident.findUnique.mockResolvedValueOnce({
        id: 1,
        versions: [
          makeVersionRow({
            attachments: [{ id: 101 }, { id: 102 }, { id: 103 }],
          }),
        ],
      });
      txMock.incidentVersion.create.mockResolvedValueOnce(
        makeVersionRow({
          attachments: [{ id: 103 }, { id: 104 }],
        }),
      );

      const updateResult = await updateIncident(
        1,
        makeValidIncidentForm({ attachmentsIds: [103, 104] }),
      );

      expect(updateResult.success).toBe(true);
      expect(deleteFileIfUnreferencedMock).toHaveBeenCalledTimes(2);
      expect(deleteFileIfUnreferencedMock).toHaveBeenCalledWith(101);
      expect(deleteFileIfUnreferencedMock).toHaveBeenCalledWith(102);
      expect(deleteFileIfUnreferencedMock).not.toHaveBeenCalledWith(103);
      expect(deleteFileIfUnreferencedMock).not.toHaveBeenCalledWith(104);

      vi.clearAllMocks();

      txMock.incident.findUnique.mockResolvedValueOnce({
        id: 1,
        versions: [
          makeVersionRow({
            attachments: [{ id: 103 }],
          }),
        ],
      });

      const noChangeResult = await updateIncident(
        1,
        makeValidIncidentForm({ attachmentsIds: [103] }),
      );

      expect(noChangeResult.success).toBe(true);
      expect(deleteFileIfUnreferencedMock).not.toHaveBeenCalled();
    });
  });

  describe("deactivateIncident", () => {
    it("INC-DEACT-01: calls forbidden() when { incident: ['deactivate'] } permission is false", async () => {
      hasPermissionsMock.mockResolvedValue(false);

      await expect(deactivateIncident(1)).rejects.toThrow(NEXT_FORBIDDEN_ERROR);
    });

    it("INC-DEACT-02: returns 'Incidente no encontrado' when missing", async () => {
      txMock.incident.findUnique.mockResolvedValue(null);

      const result = await deactivateIncident(1);

      expect(result).toEqual({
        success: false,
        data: { message: "Incidente no encontrado", errors: [] },
      });
    });

    it("INC-DEACT-03: returns 'El incidente ya se encuentra desactivado' when already inactive", async () => {
      txMock.incident.findUnique.mockResolvedValue({
        id: 1,
        versions: [makeVersionRow({ active: false })],
      });

      const result = await deactivateIncident(1);

      expect(result).toEqual({
        success: false,
        data: {
          message: "El incidente ya se encuentra desactivado",
          errors: [],
        },
      });
    });

    it("INC-DEACT-04: returns 'No se puede desactivar un incidente vinculado a una acción vigente' when hasCurrentActionOrigin is true", async () => {
      txMock.incident.findUnique.mockResolvedValue({
        id: 1,
        versions: [makeVersionRow({ active: true })],
      });
      hasCurrentActionOriginMock.mockResolvedValue(true);

      const result = await deactivateIncident(1);

      expect(result).toEqual({
        success: false,
        data: {
          message: "No se puede desactivar un incidente vinculado a una acción vigente",
          errors: [],
        },
      });
    });

    it("INC-DEACT-05: creates inactive version, revalidates paths, and returns success", async () => {
      txMock.incident.findUnique.mockResolvedValue({
        id: 1,
        versions: [makeVersionRow({ active: true })],
      });
      txMock.incidentVersion.create.mockResolvedValue(makeVersionRow({ active: false }));

      const result = await deactivateIncident(1);

      expect(result.success).toBe(true);
      expect(txMock.incidentVersion.create).toHaveBeenCalledTimes(1);
      expect(revalidatePathMock).toHaveBeenCalledWith("/incidentes");
      expect(revalidatePathMock).toHaveBeenCalledWith("/");
      expect(revalidatePathMock).toHaveBeenCalledWith("/incidentes/26.03.15_TBAR(A)T");
    });
  });

  describe("reactivateIncident", () => {
    it("INC-REACT-01: calls forbidden() when { incident: ['reactivate'] } permission is false", async () => {
      hasPermissionsMock.mockResolvedValue(false);

      await expect(reactivateIncident(1)).rejects.toThrow(NEXT_FORBIDDEN_ERROR);
    });

    it("INC-REACT-02: returns 'Incidente no encontrado' when missing", async () => {
      txMock.incident.findUnique.mockResolvedValue(null);

      const result = await reactivateIncident(1);

      expect(result).toEqual({
        success: false,
        data: { message: "Incidente no encontrado", errors: [] },
      });
    });

    it("INC-REACT-03: returns 'El incidente ya se encuentra activo' when already active", async () => {
      txMock.incident.findUnique.mockResolvedValue({
        id: 1,
        versions: [makeVersionRow({ active: true })],
      });

      const result = await reactivateIncident(1);

      expect(result).toEqual({
        success: false,
        data: { message: "El incidente ya se encuentra activo", errors: [] },
      });
    });

    it("INC-REACT-04: creates active version, revalidates paths, and returns success", async () => {
      txMock.incident.findUnique.mockResolvedValue({
        id: 1,
        versions: [makeVersionRow({ active: false })],
      });
      txMock.incidentVersion.create.mockResolvedValue(makeVersionRow({ active: true }));

      const result = await reactivateIncident(1);

      expect(result.success).toBe(true);
      expect(txMock.incidentVersion.create).toHaveBeenCalledTimes(1);
      expect(revalidatePathMock).toHaveBeenCalledWith("/incidentes");
      expect(revalidatePathMock).toHaveBeenCalledWith("/");
      expect(revalidatePathMock).toHaveBeenCalledWith("/incidentes/26.03.15_TBAR(A)T");
    });
  });

  describe("getIncidentVersions", () => {
    it("INC-HIST-01: calls forbidden() when { incident: ['history'] } permission is false", async () => {
      hasPermissionsMock.mockResolvedValue(false);

      await expect(getIncidentVersions(1)).rejects.toThrow(NEXT_FORBIDDEN_ERROR);
    });

    it("INC-HIST-02: calls notFound() when incident is null", async () => {
      prismaMock.incident.findUnique.mockResolvedValue(null);

      await expect(getIncidentVersions(1)).rejects.toThrow(NEXT_NOT_FOUND_ERROR);
    });

    it("INC-HIST-03: returns mapped IncidentVersion[] on success and 'Error al obtener el historial del incidente' on error", async () => {
      prismaMock.incident.findUnique.mockResolvedValueOnce({
        id: 1,
        versions: [makeVersionRow()],
      });

      const okResult = await getIncidentVersions(1);

      expect(okResult.success).toBe(true);
      if (okResult.success) {
        expect(okResult.data).toHaveLength(1);
      }

      prismaMock.incident.findUnique.mockRejectedValueOnce(new Error("DB error"));

      const errResult = await getIncidentVersions(1);

      expect(errResult).toEqual({
        success: false,
        data: {
          message: "Error al obtener el historial del incidente",
          errors: [expect.any(Error)],
        },
      });
    });
  });
});

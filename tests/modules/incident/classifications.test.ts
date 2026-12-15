import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", () => ({
  prisma: {},
}));

import { incidentFormSchema } from "@/modules/incident/types";
import {
  hasIncidentChanges,
  resolveIncidentClassificationIds,
  resolveIncidentDepartmentId,
} from "@/modules/incident/util";

const baseIncidentPayload = {
  type: "T" as const,
  description: "Incidente de prueba",
  incidentDateTime: new Date("2026-12-15T10:00:00Z"),
  location: "Planta 1",
  area: "Montaje",
  departmentId: 1,
  managerId: 1,
  machineEquipment: "Prensa 1",
  workstationName: "WS-01",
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
  classificationsIds: [1],
  newClassifications: [] as string[],
  attachmentsIds: [],
};

describe("incidentFormSchema newClassifications", () => {
  it("trims values in newClassifications and allows omitting it", () => {
    const { newClassifications: _, ...withoutNew } = baseIncidentPayload;
    const omitted = incidentFormSchema.parse(withoutNew);
    const parsed = incidentFormSchema.parse({
      ...baseIncidentPayload,
      newClassifications: ["  Nueva Clasificación  "],
    });

    expect(omitted.newClassifications).toBeUndefined();
    expect(parsed.newClassifications).toEqual(["Nueva Clasificación"]);
  });

  it("rejects empty strings in newClassifications", () => {
    const result = incidentFormSchema.safeParse({
      ...baseIncidentPayload,
      newClassifications: ["   "],
    });

    expect(result.success).toBe(false);
  });
});

describe("hasIncidentChanges with newClassifications", () => {
  it("returns true when newClassifications is non-empty even if existing IDs match", () => {
    const current = {
      ...baseIncidentPayload,
      id: 1,
      incidentId: 1,
      code: "26.12.15_TBAR(1)T",
      active: true,
      updatedAt: new Date(),
      updatedBy: 1,
      involvedEmployees: [],
      witnessEmployees: [],
      involvedExternalPeople: [],
      witnessExternalPeople: [],
      classifications: [{ id: 1 }],
      attachments: [],
    };

    expect(
      hasIncidentChanges(current, {
        ...baseIncidentPayload,
        newClassifications: ["Ergonomía"],
      }),
    ).toBe(true);
  });
});

describe("resolveIncidentClassificationIds", () => {
  it("reuses active classifications case-insensitively and creates new ones", async () => {
    let nextId = 10;
    const createEntity = vi.fn(async () => ({ id: nextId++ }));
    const createVersion = vi.fn(async () => ({}));
    const tx = {
      classification: {
        findMany: vi.fn(async () => [
          {
            id: 2,
            versions: [{ active: true, name: "Seguridad" }],
          },
          {
            id: 3,
            versions: [{ active: false, name: "Inactiva" }],
          },
        ]),
        create: createEntity,
      },
      classificationVersion: {
        create: createVersion,
      },
    };

    const result = await resolveIncidentClassificationIds(
      tx as never,
      [1],
      ["seguridad", "Nueva A", "nueva a", "Inactiva"],
      99,
      new Date("2026-12-15T12:00:00Z"),
    );

    expect(result.classificationIds).toEqual([1, 2, 10, 11]);
    expect(result.createdCount).toBe(2);
    expect(createEntity).toHaveBeenCalledTimes(2);
    expect(createVersion).toHaveBeenCalledTimes(2);
  });
});

describe("incidentFormSchema newDepartment", () => {
  it("allows omitting departmentId when newDepartment is provided", () => {
    const { departmentId: _, ...withoutDepartmentId } = baseIncidentPayload;
    const parsed = incidentFormSchema.parse({
      ...withoutDepartmentId,
      newDepartment: "  Logística  ",
    });

    expect(parsed.departmentId).toBeUndefined();
    expect(parsed.newDepartment).toBe("Logística");
  });

  it("rejects when both departmentId and newDepartment are missing", () => {
    const { departmentId: _, ...withoutDepartmentId } = baseIncidentPayload;
    const result = incidentFormSchema.safeParse(withoutDepartmentId);

    expect(result.success).toBe(false);
  });
});

describe("resolveIncidentDepartmentId", () => {
  it("reuses active department case-insensitively and creates new one otherwise", async () => {
    let nextId = 20;
    const createEntity = vi.fn(async () => ({ id: nextId++ }));
    const createVersion = vi.fn(async () => ({}));
    const tx = {
      department: {
        findMany: vi.fn(async () => [
          {
            id: 5,
            versions: [{ active: true, name: "Mantenimiento" }],
          },
          {
            id: 6,
            versions: [{ active: false, name: "Inactivo" }],
          },
        ]),
        create: createEntity,
      },
      departmentVersion: {
        create: createVersion,
      },
    };

    const reused = await resolveIncidentDepartmentId(
      tx as never,
      undefined,
      "mantenimiento",
      99,
      new Date("2026-12-15T12:00:00Z"),
    );

    expect(reused).toEqual({ departmentId: 5, created: false });
    expect(createEntity).not.toHaveBeenCalled();

    const created = await resolveIncidentDepartmentId(
      tx as never,
      undefined,
      "Inactivo",
      99,
      new Date("2026-12-15T12:00:00Z"),
    );

    expect(created).toEqual({ departmentId: 20, created: true });
    expect(createEntity).toHaveBeenCalledTimes(1);
    expect(createVersion).toHaveBeenCalledTimes(1);
  });
});

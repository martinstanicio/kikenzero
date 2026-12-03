import { beforeEach, describe, expect, it, vi } from "vitest";

const { prismaMock } = vi.hoisted(() => ({
  prismaMock: {
    severityVersion: {
      findFirst: vi.fn(),
    },
    incidentVersion: {
      findMany: vi.fn(),
    },
  },
}));

vi.mock("@/lib/prisma", () => ({
  prisma: prismaMock,
}));

import type { IncidentForm } from "@/modules/incident/types";
import { generateCode, hasIncidentChanges, haveSameIds, toIncident } from "@/modules/incident/util";

function makeVersionRecord(overrides: Record<string, unknown> = {}) {
  const incidentDateTime = new Date("2026-03-15T10:30:00.000Z");

  return {
    id: 10,
    incidentId: 1,
    code: "26.03.15_TBAR(A)T",
    type: "T" as const,
    description: "Slip and fall",
    incidentDateTime,
    location: "Building A",
    area: null as string | null,
    departmentId: 1,
    managerId: 2,
    machineEquipment: "Forklift",
    workstationName: "Station 1",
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
    ...overrides,
  };
}

function makeFormInput(overrides: Partial<IncidentForm> = {}): IncidentForm {
  return {
    type: "T",
    description: "Slip and fall",
    incidentDateTime: new Date("2026-03-15T10:30:00.000Z"),
    location: "Building A",
    area: undefined,
    departmentId: 1,
    managerId: 2,
    machineEquipment: "Forklift",
    workstationName: "Station 1",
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

describe("incident util", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("INC-UTIL-01: toIncident maps id and all IncidentVersionModel fields", () => {
    const version = makeVersionRecord();
    const result = toIncident(1, version as never);

    expect(result).toMatchObject({
      id: 1,
      code: "26.03.15_TBAR(A)T",
      type: "T",
      description: "Slip and fall",
      location: "Building A",
    });
    expect(result).not.toHaveProperty("active");
  });

  it("INC-UTIL-02: haveSameIds returns true for same IDs in different order and false for different lengths or IDs", () => {
    expect(haveSameIds([1, 2, 3], [3, 1, 2])).toBe(true);
    expect(haveSameIds([], [])).toBe(true);
    expect(haveSameIds([1, 2], [1, 2, 3])).toBe(false);
    expect(haveSameIds([1, 2], [1, 4])).toBe(false);
  });

  it("INC-UTIL-03: hasIncidentChanges returns false when all fields match and area normalizes undefined/empty string to null", () => {
    const current = {
      ...makeVersionRecord({ area: null }),
      involvedEmployees: [{ id: 1 }, { id: 2 }],
      witnessEmployees: [],
      involvedExternalPeople: [],
      witnessExternalPeople: [],
      classifications: [{ id: 5 }],
      attachments: [],
    };

    const nextWithUndefined = makeFormInput({
      area: undefined,
      involvedEmployeesIds: [2, 1],
      classificationsIds: [5],
    });
    const nextWithEmpty = makeFormInput({
      area: "",
      involvedEmployeesIds: [2, 1],
      classificationsIds: [5],
    });

    expect(hasIncidentChanges(current as never, nextWithUndefined)).toBe(false);
    expect(hasIncidentChanges(current as never, nextWithEmpty)).toBe(false);
  });

  it("INC-UTIL-04: hasIncidentChanges returns true when any scalar field, date, or relation ID array changes", () => {
    const baseCurrent = {
      ...makeVersionRecord(),
      involvedEmployees: [{ id: 1 }],
      witnessEmployees: [],
      involvedExternalPeople: [],
      witnessExternalPeople: [],
      classifications: [],
      attachments: [],
    };

    expect(
      hasIncidentChanges(
        baseCurrent as never,
        makeFormInput({ description: "Updated", involvedEmployeesIds: [1] }),
      ),
    ).toBe(true);

    expect(
      hasIncidentChanges(
        baseCurrent as never,
        makeFormInput({
          incidentDateTime: new Date("2026-03-16T10:30:00.000Z"),
          involvedEmployeesIds: [1],
        }),
      ),
    ).toBe(true);

    expect(
      hasIncidentChanges(baseCurrent as never, makeFormInput({ involvedEmployeesIds: [1, 2] })),
    ).toBe(true);
  });

  it("INC-UTIL-05: generateCode throws 'Nivel de severidad no encontrado' when severityVersion is missing", async () => {
    prismaMock.severityVersion.findFirst.mockResolvedValue(null);

    await expect(
      generateCode({
        incidentDateTime: new Date("2026-03-15T10:30:00.000Z"),
        severityId: 99,
        type: "T",
      }),
    ).rejects.toThrow("Nivel de severidad no encontrado");
  });

  it("INC-UTIL-06: generateCode returns baseCode when no collisions exist", async () => {
    prismaMock.severityVersion.findFirst.mockResolvedValue({ code: "A" });
    prismaMock.incidentVersion.findMany.mockResolvedValue([]);

    const code = await generateCode({
      incidentDateTime: new Date("2026-03-15T10:30:00.000Z"),
      severityId: 1,
      type: "T",
    });

    expect(code).toBe("26.03.15_TBAR(A)T");
  });

  it("INC-UTIL-07: generateCode appends _001 or _002 when baseCode and _001 already exist", async () => {
    prismaMock.severityVersion.findFirst.mockResolvedValue({ code: "A" });
    prismaMock.incidentVersion.findMany.mockResolvedValueOnce([{ code: "26.03.15_TBAR(A)T" }]);

    const firstCollision = await generateCode({
      incidentDateTime: new Date("2026-03-15T10:30:00.000Z"),
      severityId: 1,
      type: "T",
    });

    expect(firstCollision).toBe("26.03.15_TBAR(A)T_001");

    prismaMock.incidentVersion.findMany.mockResolvedValueOnce([
      { code: "26.03.15_TBAR(A)T" },
      { code: "26.03.15_TBAR(A)T_001" },
    ]);

    const secondCollision = await generateCode({
      incidentDateTime: new Date("2026-03-15T10:30:00.000Z"),
      severityId: 1,
      type: "T",
    });

    expect(secondCollision).toBe("26.03.15_TBAR(A)T_002");
  });
});

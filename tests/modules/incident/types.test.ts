import { describe, expect, it } from "vitest";

import { incidentFormSchema } from "@/modules/incident/types";

function makeValidIncidentInput() {
  return {
    type: "T" as const,
    description: "Slip and fall in hallway",
    incidentDateTime: "2026-03-15T10:30:00.000Z",
    location: "Building A",
    area: "Hallway 2",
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
  };
}

describe("incidentFormSchema", () => {
  it("INC-TYPE-01: accepts valid IncidentForm input and applies empty array defaults", () => {
    const result = incidentFormSchema.parse(makeValidIncidentInput());

    expect(result.type).toBe("T");
    expect(result.incidentDateTime).toBeInstanceOf(Date);
    expect(result.involvedEmployeesIds).toEqual([]);
    expect(result.witnessEmployeesIds).toEqual([]);
    expect(result.involvedExternalPeopleIds).toEqual([]);
    expect(result.witnessExternalPeopleIds).toEqual([]);
    expect(result.classificationsIds).toEqual([]);
    expect(result.attachmentsIds).toEqual([]);
  });

  it("INC-TYPE-02: rejects empty description, location, machineEquipment, workstationName, or invalid type", () => {
    expect(() =>
      incidentFormSchema.parse({ ...makeValidIncidentInput(), description: "   " }),
    ).toThrow();
    expect(() => incidentFormSchema.parse({ ...makeValidIncidentInput(), location: "" })).toThrow();
    expect(() =>
      incidentFormSchema.parse({ ...makeValidIncidentInput(), machineEquipment: " " }),
    ).toThrow();
    expect(() =>
      incidentFormSchema.parse({ ...makeValidIncidentInput(), workstationName: "" }),
    ).toThrow();
    expect(() => incidentFormSchema.parse({ ...makeValidIncidentInput(), type: "X" })).toThrow();
  });

  it("INC-TYPE-03: rejects non-positive IDs for departmentId, managerId, severityId, and catalog IDs", () => {
    expect(() =>
      incidentFormSchema.parse({ ...makeValidIncidentInput(), departmentId: 0 }),
    ).toThrow();
    expect(() =>
      incidentFormSchema.parse({ ...makeValidIncidentInput(), managerId: -1 }),
    ).toThrow();
    expect(() =>
      incidentFormSchema.parse({ ...makeValidIncidentInput(), severityId: 0 }),
    ).toThrow();
    expect(() =>
      incidentFormSchema.parse({ ...makeValidIncidentInput(), shopAxisId: 0 }),
    ).toThrow();
    expect(() =>
      incidentFormSchema.parse({ ...makeValidIncidentInput(), jobTypeId: -5 }),
    ).toThrow();
  });
});

import { describe, expect, it } from "vitest";

import { quickObservationFormSchema } from "@/modules/quick-observation/types";

describe("quickObservationFormSchema", () => {
  it("QO-TYPE-01: accepts valid input and rejects empty area, empty description, or empty potentialHarmsIds", () => {
    const valid = quickObservationFormSchema.parse({
      departmentId: 1,
      area: "Line 2",
      potentialHarmsIds: [1, 2],
      description: "Exposed electrical cable",
    });

    expect(valid).toEqual({
      departmentId: 1,
      area: "Line 2",
      potentialHarmsIds: [1, 2],
      description: "Exposed electrical cable",
    });

    expect(() =>
      quickObservationFormSchema.parse({
        departmentId: 1,
        area: "   ",
        potentialHarmsIds: [1],
        description: "Exposed electrical cable",
      }),
    ).toThrow();

    expect(() =>
      quickObservationFormSchema.parse({
        departmentId: 1,
        area: "Line 2",
        potentialHarmsIds: [1],
        description: "",
      }),
    ).toThrow();

    expect(() =>
      quickObservationFormSchema.parse({
        departmentId: 1,
        area: "Line 2",
        potentialHarmsIds: [],
        description: "Exposed electrical cable",
      }),
    ).toThrow();
  });
});

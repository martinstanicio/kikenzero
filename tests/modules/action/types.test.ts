import { describe, expect, it } from "vitest";

import { actionReviewSchema, createActionSchema, updateActionSchema } from "@/modules/action/types";

describe("action schemas", () => {
  it("ACT-TYPE-01: createActionSchema rejects duplicate IDs, empty responsibleIds, missing origin events, or unknown keys", () => {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const valid = createActionSchema.parse({
      description: "Install safety guard",
      dueDate: tomorrow,
      responsibleIds: [1, 2],
      incidentIds: [10],
      quickObservationIds: [],
      bosEvaluationIds: [],
      attachmentIds: [5],
    });

    expect(valid.description).toBe("Install safety guard");

    expect(() =>
      createActionSchema.parse({
        description: "Install safety guard",
        responsibleIds: [1, 1],
        incidentIds: [10],
        quickObservationIds: [],
        attachmentIds: [],
      }),
    ).toThrow();

    expect(() =>
      createActionSchema.parse({
        description: "Install safety guard",
        responsibleIds: [],
        incidentIds: [10],
        quickObservationIds: [],
        attachmentIds: [],
      }),
    ).toThrow();

    expect(() =>
      createActionSchema.parse({
        description: "Install safety guard",
        responsibleIds: [1],
        incidentIds: [],
        quickObservationIds: [],
        bosEvaluationIds: [],
        attachmentIds: [],
      }),
    ).toThrow();

    expect(() =>
      createActionSchema.parse({
        description: "Install safety guard",
        responsibleIds: [1],
        incidentIds: [10],
        quickObservationIds: [],
        attachmentIds: [],
        unknownKey: "nope",
      }),
    ).toThrow();
  });

  it("ACT-TYPE-04: createActionSchema accepts multiple bosEvaluationIds as sole origin and rejects duplicates", () => {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const valid = createActionSchema.parse({
      description: "Reinforce PPE compliance",
      dueDate: tomorrow,
      responsibleIds: [1],
      incidentIds: [],
      quickObservationIds: [],
      bosEvaluationIds: [1, 2],
      attachmentIds: [],
    });

    expect(valid.bosEvaluationIds).toEqual([1, 2]);

    expect(() =>
      createActionSchema.parse({
        description: "Reinforce PPE compliance",
        responsibleIds: [1],
        incidentIds: [],
        quickObservationIds: [],
        bosEvaluationIds: [1, 1],
        attachmentIds: [],
      }),
    ).toThrow();
  });

  it("ACT-TYPE-02: updateActionSchema rejects empty object ({}) and unknown keys", () => {
    expect(() => updateActionSchema.parse({})).toThrow();
    expect(() => updateActionSchema.parse({ unknownKey: 123 })).toThrow();

    const valid = updateActionSchema.parse({ description: "Updated" });
    expect(valid.description).toBe("Updated");
  });

  it("ACT-TYPE-05: createActionSchema requires dueDate >= today and updateActionSchema accepts valid dueDate", () => {
    const today = new Date();
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);

    expect(() =>
      createActionSchema.parse({
        description: "Install safety guard",
        responsibleIds: [1],
        incidentIds: [10],
        quickObservationIds: [],
        bosEvaluationIds: [],
        attachmentIds: [],
      }),
    ).toThrow();

    expect(() =>
      createActionSchema.parse({
        description: "Install safety guard",
        dueDate: yesterday,
        responsibleIds: [1],
        incidentIds: [10],
        quickObservationIds: [],
        bosEvaluationIds: [],
        attachmentIds: [],
      }),
    ).toThrow();

    const validCreate = createActionSchema.parse({
      description: "Install safety guard",
      dueDate: tomorrow,
      responsibleIds: [1],
      incidentIds: [10],
      quickObservationIds: [],
      bosEvaluationIds: [],
      attachmentIds: [],
    });

    expect(validCreate.dueDate).toBeInstanceOf(Date);

    const validUpdate = updateActionSchema.parse({ dueDate: "2026-12-20" });
    expect(validUpdate.dueDate).toBeInstanceOf(Date);
  });

  it("ACT-TYPE-03: actionReviewSchema accepts 'aprobada' / 'rechazada' and rejects other states", () => {
    expect(actionReviewSchema.parse({ state: "aprobada" }).state).toBe("aprobada");
    expect(actionReviewSchema.parse({ state: "rechazada", notes: "Fix it" }).state).toBe(
      "rechazada",
    );

    expect(() => actionReviewSchema.parse({ state: "abierta" })).toThrow();
    expect(() => actionReviewSchema.parse({ state: "en_revision" })).toThrow();
  });
});

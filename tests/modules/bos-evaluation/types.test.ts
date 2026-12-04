import { describe, expect, it } from "vitest";

import { bosEvaluationFormSchema } from "@/modules/bos-evaluation/types";

describe("bosEvaluationFormSchema", () => {
  it("BOS-EVAL-TYPE-01: accepts valid evaluation with 1-5 integer frequencies and optional comments", () => {
    const valid = bosEvaluationFormSchema.parse({
      bosTemplateId: 1,
      observedId: 11,
      departmentId: 2,
      comments: "  Buen desempeño  ",
      responses: [
        { bosItemId: 100, frequency: 1 },
        { bosItemId: 101, frequency: 5 },
      ],
    });

    expect(valid.bosTemplateId).toBe(1);
    expect(valid.comments).toBe("Buen desempeño");
    expect(valid.responses).toHaveLength(2);
  });

  it("BOS-EVAL-TYPE-02: rejects frequency outside 1-5, non-integer frequency, duplicate bosItemId, empty responses, or unknown keys", () => {
    const base = {
      bosTemplateId: 1,
      observedId: 11,
      departmentId: 2,
    };

    expect(() =>
      bosEvaluationFormSchema.parse({
        ...base,
        responses: [{ bosItemId: 100, frequency: 0 }],
      }),
    ).toThrow();

    expect(() =>
      bosEvaluationFormSchema.parse({
        ...base,
        responses: [{ bosItemId: 100, frequency: 6 }],
      }),
    ).toThrow();

    expect(() =>
      bosEvaluationFormSchema.parse({
        ...base,
        responses: [{ bosItemId: 100, frequency: 3.5 }],
      }),
    ).toThrow();

    expect(() =>
      bosEvaluationFormSchema.parse({
        ...base,
        responses: [
          { bosItemId: 100, frequency: 4 },
          { bosItemId: 100, frequency: 5 },
        ],
      }),
    ).toThrow();

    expect(() =>
      bosEvaluationFormSchema.parse({
        ...base,
        responses: [],
      }),
    ).toThrow();

    expect(() =>
      bosEvaluationFormSchema.parse({
        ...base,
        responses: [{ bosItemId: 100, frequency: 4 }],
        extraField: "nope",
      }),
    ).toThrow();
  });
});

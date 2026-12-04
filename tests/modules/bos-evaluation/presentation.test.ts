import { describe, expect, it } from "vitest";

import {
  BOS_FREQUENCY_SCALE,
  calculateBosAverageScore,
  getBosFrequencyMeta,
  getBosResponseDistribution,
  getBosScoreBadgeVariant,
  groupBosEvaluationsByEmployee,
  groupBosResponsesByItem,
} from "@/modules/bos-evaluation/presentation";

describe("bos-evaluation presentation", () => {
  it("BOS-EVAL-PRES-01: defines fixed Likert 1-5 scale with expected labels", () => {
    expect(BOS_FREQUENCY_SCALE).toHaveLength(5);
    expect(BOS_FREQUENCY_SCALE.map((entry) => entry.value)).toEqual([1, 2, 3, 4, 5]);
    expect(BOS_FREQUENCY_SCALE.map((entry) => entry.label)).toEqual([
      "Casi nunca",
      "Rara vez",
      "A veces",
      "Frecuentemente",
      "Casi siempre",
    ]);

    expect(getBosFrequencyMeta(1)?.label).toBe("Casi nunca");
    expect(getBosFrequencyMeta(5)?.label).toBe("Casi siempre");
    expect(getBosFrequencyMeta(0)).toBeUndefined();
    expect(getBosFrequencyMeta(6)).toBeUndefined();
  });

  it("BOS-EVAL-PRES-02: calculateBosAverageScore computes arithmetic mean dynamically", () => {
    expect(calculateBosAverageScore([])).toBe(0);
    expect(calculateBosAverageScore([{ frequency: 5 }, { frequency: 3 }, { frequency: 4 }])).toBe(
      4,
    );
    expect(calculateBosAverageScore([{ frequency: 1 }, { frequency: 2 }])).toBe(1.5);
  });

  it("BOS-EVAL-PRES-03: getBosScoreBadgeVariant maps score ranges to semantic variants", () => {
    expect(getBosScoreBadgeVariant(1.5)).toBe("catastrophic");
    expect(getBosScoreBadgeVariant(2.5)).toBe("critical");
    expect(getBosScoreBadgeVariant(3.5)).toBe("moderate");
    expect(getBosScoreBadgeVariant(4.2)).toBe("warning");
    expect(getBosScoreBadgeVariant(4.5)).toBe("success");
  });

  it("BOS-EVAL-PRES-04: groupBosEvaluationsByEmployee groups by observed employee, computes overall average, and sorts", () => {
    const evaluations = [
      {
        id: 1,
        evaluationDate: new Date("2026-04-01T10:00:00.000Z"),
        observed: { id: 12, name: "Carlos", username: 12 },
        evaluator: { id: 6, name: "Charles", username: 6 },
        department: { id: 1, name: "Door" },
        responses: [
          { id: 1, bosItemId: 100, order: 1, criticalBehavior: "Usa casco", frequency: 4 },
          { id: 2, bosItemId: 101, order: 2, criticalBehavior: "Usa guantes", frequency: 2 },
        ],
      },
      {
        id: 2,
        evaluationDate: new Date("2026-04-03T10:00:00.000Z"),
        observed: { id: 11, name: "Ana", username: 11 },
        evaluator: { id: 6, name: "Charles", username: 6 },
        department: { id: 1, name: "Door" },
        responses: [
          { id: 3, bosItemId: 100, order: 1, criticalBehavior: "Usa casco", frequency: 5 },
        ],
      },
      {
        id: 3,
        evaluationDate: new Date("2026-04-05T10:00:00.000Z"),
        observed: { id: 12, name: "Carlos", username: 12 },
        evaluator: { id: 1, name: "Matias", username: 1 },
        department: { id: 1, name: "Door" },
        responses: [
          { id: 4, bosItemId: 100, order: 1, criticalBehavior: "Usa casco", frequency: 6 },
        ],
      },
    ];

    const grouped = groupBosEvaluationsByEmployee(evaluations as never);

    expect(grouped.map((g) => g.observed.name)).toEqual(["Ana", "Carlos"]);
    expect(grouped[0].averageScore).toBe(5);
    expect(grouped[1].evaluations.map((e) => e.id)).toEqual([3, 1]);
    expect(grouped[1].averageScore).toBe(4);
  });

  it("BOS-EVAL-PRES-05: groupBosResponsesByItem preserves current item order, appends historical items, and computes item average", () => {
    const currentItems = [
      { id: 100, order: 1, criticalBehavior: "Usa casco" },
      { id: 101, order: 2, criticalBehavior: "Usa guantes" },
    ];
    const evaluations = [
      {
        id: 1,
        evaluationDate: new Date("2026-04-01T10:00:00.000Z"),
        observed: { id: 11, name: "Ana", username: 11 },
        evaluator: { id: 6, name: "Charles", username: 6 },
        department: { id: 1, name: "Door" },
        responses: [
          { id: 1, bosItemId: 100, order: 1, criticalBehavior: "Usa casco", frequency: 4 },
          { id: 2, bosItemId: 99, order: 1, criticalBehavior: "Ítem histórico", frequency: 2 },
        ],
      },
      {
        id: 2,
        evaluationDate: new Date("2026-04-02T10:00:00.000Z"),
        observed: { id: 12, name: "Carlos", username: 12 },
        evaluator: { id: 6, name: "Charles", username: 6 },
        department: { id: 1, name: "Door" },
        responses: [
          { id: 3, bosItemId: 100, order: 1, criticalBehavior: "Usa casco", frequency: 5 },
        ],
      },
    ];

    const grouped = groupBosResponsesByItem(evaluations as never, currentItems);

    expect(grouped.map((g) => g.criticalBehavior)).toEqual([
      "Usa casco",
      "Usa guantes",
      "Ítem histórico",
    ]);
    expect(grouped[0].averageScore).toBe(4.5);
    expect(grouped[0].responses.map((r) => r.observed.name)).toEqual(["Carlos", "Ana"]);
    expect(grouped[1].responses).toHaveLength(0);
    expect(grouped[2].isHistorical).toBe(true);
  });

  it("BOS-EVAL-PRES-06: getBosResponseDistribution counts responses across all 5 Likert levels", () => {
    const evaluations = [
      { responses: [{ frequency: 5 }, { frequency: 3 }] },
      { responses: [{ frequency: 5 }, { frequency: 1 }] },
    ];

    const distribution = getBosResponseDistribution(evaluations);

    expect(distribution).toEqual([
      {
        value: 1,
        key: "catastrophic",
        label: "Casi nunca",
        count: 1,
        fill: "var(--color-catastrophic)",
      },
      {
        value: 2,
        key: "critical",
        label: "Rara vez",
        count: 0,
        fill: "var(--color-critical)",
      },
      {
        value: 3,
        key: "moderate",
        label: "A veces",
        count: 1,
        fill: "var(--color-moderate)",
      },
      {
        value: 4,
        key: "warning",
        label: "Frecuentemente",
        count: 0,
        fill: "var(--color-warning)",
      },
      {
        value: 5,
        key: "success",
        label: "Casi siempre",
        count: 2,
        fill: "var(--color-success)",
      },
    ]);
  });
});

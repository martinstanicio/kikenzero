export type BosScoreBadgeVariant = "catastrophic" | "critical" | "moderate" | "warning" | "success";

export type BosFrequencyOption = {
  value: 1 | 2 | 3 | 4 | 5;
  label: string;
  description: string;
  variant: BosScoreBadgeVariant;
};

export const BOS_FREQUENCY_SCALE: readonly BosFrequencyOption[] = [
  {
    value: 1,
    label: "Casi nunca",
    description: "0% a 20% del tiempo",
    variant: "catastrophic",
  },
  {
    value: 2,
    label: "Rara vez",
    description: "21% a 40% del tiempo",
    variant: "critical",
  },
  {
    value: 3,
    label: "A veces",
    description: "41% a 60% del tiempo",
    variant: "moderate",
  },
  {
    value: 4,
    label: "Frecuentemente",
    description: "61% a 80% del tiempo",
    variant: "warning",
  },
  {
    value: 5,
    label: "Casi siempre",
    description: "81% a 100% del tiempo",
    variant: "success",
  },
] as const;

export function getBosFrequencyMeta(frequency: number): BosFrequencyOption | undefined {
  return BOS_FREQUENCY_SCALE.find((option) => option.value === frequency);
}

export function calculateBosAverageScore(responses: readonly { frequency: number }[]): number {
  if (responses.length === 0) return 0;

  const total = responses.reduce((sum, response) => sum + response.frequency, 0);

  return total / responses.length;
}

export function getBosScoreBadgeVariant(average: number): BosScoreBadgeVariant {
  if (average < 2) return "catastrophic";
  if (average < 3) return "critical";
  if (average < 4) return "moderate";
  if (average < 4.5) return "warning";

  return "success";
}

export type GroupableBosEvaluation = {
  id: number;
  evaluationDate: Date | string;
  observed: { id: number; name: string };
  evaluator: { id: number; name: string };
  department: { id: number; name: string };
  responses: readonly {
    id: number;
    bosItemId: number;
    order: number;
    criticalBehavior: string;
    frequency: number;
  }[];
};

export type BosEmployeeGroup<TEval extends GroupableBosEvaluation> = {
  observed: TEval["observed"];
  evaluations: TEval[];
  averageScore: number;
};

export function groupBosEvaluationsByEmployee<TEval extends GroupableBosEvaluation>(
  evaluations: readonly TEval[],
): BosEmployeeGroup<TEval>[] {
  const byEmployee = new Map<number, TEval[]>();

  for (const evaluation of evaluations) {
    const list = byEmployee.get(evaluation.observed.id) ?? [];
    list.push(evaluation);
    byEmployee.set(evaluation.observed.id, list);
  }

  return Array.from(byEmployee.values())
    .map((groupEvals) => {
      const sorted = [...groupEvals].sort(
        (a, b) => new Date(b.evaluationDate).getTime() - new Date(a.evaluationDate).getTime(),
      );
      const allResponses = sorted.flatMap((evaluation) => evaluation.responses);

      return {
        observed: sorted[0].observed,
        evaluations: sorted,
        averageScore: calculateBosAverageScore(allResponses),
      };
    })
    .sort((a, b) => a.observed.name.localeCompare(b.observed.name));
}

export type BosItemGroupResponse<TEval extends GroupableBosEvaluation> = {
  evaluationId: number;
  evaluationDate: Date | string;
  observed: TEval["observed"];
  evaluator: TEval["evaluator"];
  department: TEval["department"];
  frequency: number;
};

export type BosItemGroup<TEval extends GroupableBosEvaluation> = {
  bosItemId: number;
  order: number;
  criticalBehavior: string;
  isHistorical: boolean;
  responses: BosItemGroupResponse<TEval>[];
  averageScore: number;
};

export function groupBosResponsesByItem<TEval extends GroupableBosEvaluation>(
  evaluations: readonly TEval[],
  currentItems: readonly { id: number; order: number; criticalBehavior: string }[],
): BosItemGroup<TEval>[] {
  const sortedEvaluations = [...evaluations].sort(
    (a, b) => new Date(b.evaluationDate).getTime() - new Date(a.evaluationDate).getTime(),
  );

  const currentById = new Map<number, BosItemGroup<TEval>>();
  const historicalById = new Map<number, BosItemGroup<TEval>>();

  for (const item of [...currentItems].sort((a, b) => a.order - b.order)) {
    currentById.set(item.id, {
      bosItemId: item.id,
      order: item.order,
      criticalBehavior: item.criticalBehavior,
      isHistorical: false,
      responses: [],
      averageScore: 0,
    });
  }

  for (const evaluation of sortedEvaluations) {
    for (const response of evaluation.responses) {
      let group = currentById.get(response.bosItemId) ?? historicalById.get(response.bosItemId);

      if (!group) {
        group = {
          bosItemId: response.bosItemId,
          order: response.order,
          criticalBehavior: response.criticalBehavior,
          isHistorical: true,
          responses: [],
          averageScore: 0,
        };
        historicalById.set(response.bosItemId, group);
      }

      group.responses.push({
        evaluationId: evaluation.id,
        evaluationDate: evaluation.evaluationDate,
        observed: evaluation.observed,
        evaluator: evaluation.evaluator,
        department: evaluation.department,
        frequency: response.frequency,
      });
    }
  }

  const allGroups = [...currentById.values(), ...historicalById.values()];

  for (const group of allGroups) {
    group.averageScore = calculateBosAverageScore(group.responses);
  }

  return allGroups;
}

export type BosResponseDistributionItem = {
  value: 1 | 2 | 3 | 4 | 5;
  key: BosScoreBadgeVariant;
  label: string;
  count: number;
  fill: string;
};

export function getBosResponseDistribution(
  evaluations: readonly { responses: readonly { frequency: number }[] }[],
): BosResponseDistributionItem[] {
  const counts = new Map<number, number>();

  for (const evaluation of evaluations) {
    for (const response of evaluation.responses) {
      counts.set(response.frequency, (counts.get(response.frequency) ?? 0) + 1);
    }
  }

  return BOS_FREQUENCY_SCALE.map((option) => ({
    value: option.value,
    key: option.variant,
    label: option.label,
    count: counts.get(option.value) ?? 0,
    fill: `var(--color-${option.variant})`,
  }));
}

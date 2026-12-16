import { hasPermissions } from "@/lib/permissions";
import type {
  BosEvaluationListItem,
  BosEvaluationPayload,
  BosEvaluationWithDetails,
} from "@/modules/bos-evaluation/types";
import { toDepartment } from "@/modules/department/util";

export class BosEvaluationRuleError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BosEvaluationRuleError";
  }
}

export { getSubordinateIds } from "@/modules/employee/util";

export async function canAccessAllBosEvaluations(): Promise<boolean> {
  return hasPermissions({ "bos-evaluation": ["delete"] });
}

export function canReadBosEvaluation(
  userId: number,
  canAccessAll: boolean,
  subordinateIds: Set<number>,
  evaluation: { evaluatorId: number; observedId: number },
): boolean {
  if (canAccessAll) return true;

  if (evaluation.evaluatorId === userId) return true;

  return subordinateIds.has(evaluation.observedId);
}

export function toBosEvaluationListItem(payload: BosEvaluationPayload): BosEvaluationListItem {
  const latestDepartmentVersion = payload.department.versions[0];

  return {
    id: payload.id,
    bosTemplateId: payload.bosTemplateId,
    bosTemplateVersionId: payload.bosTemplateVersionId,
    evaluatorId: payload.evaluatorId,
    observedId: payload.observedId,
    departmentId: payload.departmentId,
    evaluationDate: payload.evaluationDate,
    comments: payload.comments,
    createdAt: payload.createdAt,
    bosTemplateTitle: payload.bosTemplateVersion.title,
    bosTemplateDescription: payload.bosTemplateVersion.description,
    evaluator: payload.evaluator,
    observed: payload.observed,
    department: latestDepartmentVersion
      ? toDepartment(payload.department.id, latestDepartmentVersion)
      : { id: payload.department.id, name: "" },
    responses: [...payload.responses]
      .sort((a, b) => a.bosItem.order - b.bosItem.order)
      .map((response) => ({
        id: response.id,
        bosItemId: response.bosItemId,
        order: response.bosItem.order,
        criticalBehavior: response.bosItem.criticalBehavior,
        frequency: response.frequency,
      })),
    actionVersionsCount: payload._count?.actionVersions ?? 0,
  };
}

export function toBosEvaluationWithDetails(
  payload: BosEvaluationPayload,
): BosEvaluationWithDetails {
  return toBosEvaluationListItem(payload);
}

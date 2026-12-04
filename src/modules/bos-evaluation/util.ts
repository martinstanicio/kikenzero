import { hasPermissions } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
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

export async function canAccessAllBosEvaluations(): Promise<boolean> {
  return hasPermissions({ "bos-evaluation": ["delete"] });
}

export async function getSubordinateIds(
  supervisorId: number,
  options: { onlyActive?: boolean } = {},
): Promise<Set<number>> {
  const { onlyActive = false } = options;
  const employees = await prisma.employee.findMany({
    select: { id: true, supervisorId: true, active: true },
  });

  const childrenBySupervisor = new Map<number, { id: number; active: boolean }[]>();

  for (const employee of employees) {
    if (employee.supervisorId === employee.id) continue;

    const list = childrenBySupervisor.get(employee.supervisorId) ?? [];
    list.push({ id: employee.id, active: employee.active });
    childrenBySupervisor.set(employee.supervisorId, list);
  }

  const subordinates = new Set<number>();
  const visited = new Set<number>([supervisorId]);
  const queue: number[] = [supervisorId];

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    const children = childrenBySupervisor.get(currentId) ?? [];

    for (const child of children) {
      if (visited.has(child.id)) continue;

      visited.add(child.id);

      if (!onlyActive || child.active) {
        subordinates.add(child.id);
      }

      queue.push(child.id);
    }
  }

  return subordinates;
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
    bosTemplateCode: payload.bosTemplate.code,
    bosTemplateTitle: payload.bosTemplateVersion.title,
    bosTemplateDescription: payload.bosTemplateVersion.description,
    evaluator: payload.evaluator,
    observed: payload.observed,
    department: latestDepartmentVersion
      ? toDepartment(payload.department.id, latestDepartmentVersion)
      : { id: payload.department.id, code: "", name: "" },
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

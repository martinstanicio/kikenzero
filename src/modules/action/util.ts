import { prisma } from "@/lib/prisma";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type {
  ActionListItem,
  ActionOriginIncident,
  ActionPayload,
  ActionVersion,
  ActionVersionPayload,
  ActionWithDetails,
} from "@/modules/action/types";

export function toActionOriginIncidents(
  incidents: ActionVersionPayload["incidents"],
): ActionOriginIncident[] {
  return incidents.flatMap((incident) => {
    const latestVersion = incident.versions[0];

    if (!latestVersion) return [];

    return [
      {
        id: incident.id,
        code: latestVersion.code,
        description: latestVersion.description,
        active: latestVersion.active,
        involvedEmployees: latestVersion.involvedEmployees,
        involvedExternalPeople: latestVersion.involvedExternalPeople,
      },
    ];
  });
}

export function toActionVersion(version: ActionVersionPayload): ActionVersion {
  return {
    ...version,
    incidents: toActionOriginIncidents(version.incidents),
    bosEvaluations: version.bosEvaluations ?? [],
  };
}

export function toActionListItem(action: ActionPayload): ActionListItem | null {
  const latestVersion = action.versions[0];
  const latestState = action.states[0];

  if (!latestVersion || !latestState) return null;

  return {
    id: action.id,
    code: action.code,
    description: latestVersion.description,
    dueDate: latestVersion.dueDate,
    updatedAt: latestVersion.updatedAt,
    updatedBy: latestVersion.updatedBy,
    updater: latestVersion.updater,
    responsibles: latestVersion.responsibles,
    incidents: toActionOriginIncidents(latestVersion.incidents),
    quickObservations: latestVersion.quickObservations,
    bosEvaluations: latestVersion.bosEvaluations ?? [],
    attachments: latestVersion.attachments,
    state: latestState.state,
    stateNotes: latestState.notes,
    stateUpdatedAt: latestState.updatedAt,
    stateUpdatedBy: latestState.updatedBy,
    stateUpdater: latestState.updater,
    stateAttachments: latestState.attachments,
  };
}

export function toActionWithDetails(action: ActionPayload): ActionWithDetails | null {
  const mappedAction = toActionListItem(action);

  if (!mappedAction) return null;

  const initialState = action.states.at(-1);

  return {
    ...mappedAction,
    createdAt: initialState?.updatedAt ?? mappedAction.stateUpdatedAt,
  };
}

export const isInActionResponsibleHierarchy = async (
  userId: number,
  responsibleIds: number[],
): Promise<boolean> => {
  const visibilityIdsByResponsible = await getActionVisibilityIds(responsibleIds);
  const visibleEmployeeIds = getActionVisibilityIdsForResponsibles(
    responsibleIds,
    visibilityIdsByResponsible,
  );

  return visibleEmployeeIds.has(userId);
};

export class ActionRuleError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ActionRuleError";
  }
}

export class ActionAuthorizationError extends Error {
  constructor() {
    super("No tiene permiso para realizar esta operación");
    this.name = "ActionAuthorizationError";
  }
}

export const getActionVisibilityIds = async (
  responsibleIds: number[],
): Promise<Map<number, Set<number>>> => {
  const employees = await prisma.employee.findMany({
    select: { id: true, supervisorId: true },
  });
  const supervisorById = new Map(employees.map((employee) => [employee.id, employee.supervisorId]));
  const visibilityIdsByResponsible = new Map<number, Set<number>>();

  for (const responsibleId of responsibleIds) {
    let currentId = responsibleId;
    const visibleEmployeeIds = new Set<number>();

    while (!visibleEmployeeIds.has(currentId)) {
      visibleEmployeeIds.add(currentId);
      const supervisorId = supervisorById.get(currentId);

      if (supervisorId === undefined || supervisorId === currentId) break;

      currentId = supervisorId;
    }

    visibilityIdsByResponsible.set(responsibleId, visibleEmployeeIds);
  }

  return visibilityIdsByResponsible;
};

export const getActionVisibilityIdsForResponsibles = (
  responsibleIds: number[],
  visibilityIdsByResponsible: Map<number, Set<number>>,
): Set<number> => {
  const visibleEmployeeIds = new Set<number>();

  for (const responsibleId of responsibleIds) {
    for (const employeeId of visibilityIdsByResponsible.get(responsibleId) ?? [responsibleId]) {
      visibleEmployeeIds.add(employeeId);
    }
  }

  return visibleEmployeeIds;
};

export const validateActionQuickObservations = async (
  quickObservationIds: number[],
): Promise<void> => {
  if (quickObservationIds.length === 0) return;

  const observations = await prisma.quickObservation.findMany({
    where: {
      id: { in: quickObservationIds },
      status: "aprobado",
      deletedAt: null,
    },
    select: { id: true },
  });

  if (observations.length !== quickObservationIds.length) {
    throw new ActionRuleError(
      "Solo se pueden vincular observaciones rápidas aprobadas y no eliminadas",
    );
  }
};

export const validateActionRelations = async (
  responsibleIds: number[],
  incidentIds: number[],
  quickObservationIds: number[],
  attachmentIds: number[],
  bosEvaluationIds: number[] = [],
): Promise<void> => {
  if (responsibleIds.length === 0) {
    throw new ActionRuleError("Debe asignar al menos un responsable activo");
  }

  if (
    incidentIds.length === 0 &&
    quickObservationIds.length === 0 &&
    bosEvaluationIds.length === 0
  ) {
    throw new ActionRuleError("Debe vincular al menos un evento de origen");
  }

  const employees = await prisma.employee.findMany({
    where: { id: { in: responsibleIds }, active: true },
    select: { id: true },
  });

  if (employees.length !== responsibleIds.length) {
    throw new ActionRuleError("Todos los responsables deben ser empleados internos activos");
  }

  if (incidentIds.length > 0) {
    const incidents = await prisma.incident.findMany({
      where: { id: { in: incidentIds } },
      include: {
        versions: {
          orderBy: LATEST_VERSION_ORDER_BY,
          take: 1,
          select: { active: true },
        },
      },
    });

    if (
      incidents.length !== incidentIds.length ||
      incidents.some((incident) => incident.versions[0]?.active !== true)
    ) {
      throw new ActionRuleError("Solo se pueden vincular incidentes activos");
    }
  }

  await validateActionQuickObservations(quickObservationIds);

  if (bosEvaluationIds.length > 0) {
    const bosEvaluations = await prisma.bosEvaluation.findMany({
      where: { id: { in: bosEvaluationIds } },
      select: { id: true },
    });

    if (bosEvaluations.length !== bosEvaluationIds.length) {
      throw new ActionRuleError("Una o más evaluaciones BOS seleccionadas no existen");
    }
  }

  await validateActionAttachments(attachmentIds);
};

export const validateActionAttachments = async (attachmentIds: number[]): Promise<void> => {
  if (attachmentIds.length === 0) return;

  const files = await prisma.file.findMany({
    where: { id: { in: attachmentIds }, deletedAt: null },
    select: { id: true },
  });

  if (files.length !== attachmentIds.length) {
    throw new ActionRuleError("Uno o más archivos no existen o fueron eliminados");
  }
};

export const hasCurrentActionOrigin = async (
  origin: { incidentId: number } | { quickObservationId: number } | { bosEvaluationId: number },
): Promise<boolean> => {
  if ("incidentId" in origin) {
    const actions = await prisma.action.findMany({
      where: {
        versions: { some: { incidents: { some: { id: origin.incidentId } } } },
      },
      select: {
        versions: {
          orderBy: LATEST_VERSION_ORDER_BY,
          take: 1,
          select: {
            incidents: {
              where: { id: origin.incidentId },
              select: { id: true },
            },
          },
        },
      },
    });

    return actions.some((action) => (action.versions[0]?.incidents.length ?? 0) > 0);
  }

  if ("bosEvaluationId" in origin) {
    const actions = await prisma.action.findMany({
      where: {
        versions: {
          some: { bosEvaluations: { some: { id: origin.bosEvaluationId } } },
        },
      },
      select: {
        versions: {
          orderBy: LATEST_VERSION_ORDER_BY,
          take: 1,
          select: {
            bosEvaluations: {
              where: { id: origin.bosEvaluationId },
              select: { id: true },
            },
          },
        },
      },
    });

    return actions.some((action) => (action.versions[0]?.bosEvaluations.length ?? 0) > 0);
  }

  const actions = await prisma.action.findMany({
    where: {
      versions: {
        some: { quickObservations: { some: { id: origin.quickObservationId } } },
      },
    },
    select: {
      versions: {
        orderBy: LATEST_VERSION_ORDER_BY,
        take: 1,
        select: {
          quickObservations: {
            where: { id: origin.quickObservationId },
            select: { id: true },
          },
        },
      },
    },
  });

  return actions.some((action) => (action.versions[0]?.quickObservations.length ?? 0) > 0);
};

export const getNextActionCode = async (
  year: number,
  db: Pick<typeof prisma, "action"> = prisma,
): Promise<string> => {
  const prefix = `AC-${year}-`;
  const lastAction = await db.action.findFirst({
    where: { code: { startsWith: prefix } },
    orderBy: { code: "desc" },
    select: { code: true },
  });

  let nextSequence = 1;

  if (lastAction) {
    const lastNumber = Number.parseInt(lastAction.code.replace(prefix, ""), 10);

    if (!Number.isNaN(lastNumber)) {
      nextSequence = lastNumber + 1;
    }
  }

  return `${prefix}${String(nextSequence).padStart(6, "0")}`;
};

import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

const latestFirst = [{ updatedAt: "desc" as const }, { id: "desc" as const }];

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
  tx: Prisma.TransactionClient,
  quickObservationIds: number[],
): Promise<void> => {
  if (quickObservationIds.length === 0) return;

  const observations = await tx.quickObservation.findMany({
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
  tx: Prisma.TransactionClient,
  responsibleIds: number[],
  incidentIds: number[],
  quickObservationIds: number[],
  attachmentIds: number[],
): Promise<void> => {
  if (responsibleIds.length === 0) {
    throw new ActionRuleError("Debe asignar al menos un responsable activo");
  }

  if (incidentIds.length === 0 && quickObservationIds.length === 0) {
    throw new ActionRuleError("Debe vincular al menos un evento de origen");
  }

  const employees = await tx.employee.findMany({
    where: { id: { in: responsibleIds }, active: true },
    select: { id: true },
  });

  if (employees.length !== responsibleIds.length) {
    throw new ActionRuleError("Todos los responsables deben ser empleados internos activos");
  }

  if (incidentIds.length > 0) {
    const incidents = await tx.incident.findMany({
      where: { id: { in: incidentIds } },
      include: {
        versions: {
          orderBy: latestFirst,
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

  await validateActionQuickObservations(tx, quickObservationIds);

  await validateActionAttachments(tx, attachmentIds);
};

export const validateActionAttachments = async (
  tx: Prisma.TransactionClient,
  attachmentIds: number[],
): Promise<void> => {
  if (attachmentIds.length === 0) return;

  const files = await tx.file.findMany({
    where: { id: { in: attachmentIds }, deletedAt: null },
    select: { id: true },
  });

  if (files.length !== attachmentIds.length) {
    throw new ActionRuleError("Uno o más archivos no existen o fueron eliminados");
  }
};

export const hasCurrentActionOrigin = async (
  tx: Prisma.TransactionClient,
  origin: { incidentId: number } | { quickObservationId: number },
): Promise<boolean> => {
  if ("incidentId" in origin) {
    const actions = await tx.action.findMany({
      where: {
        versions: { some: { incidents: { some: { id: origin.incidentId } } } },
      },
      select: {
        versions: {
          orderBy: latestFirst,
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

  const actions = await tx.action.findMany({
    where: {
      versions: {
        some: { quickObservations: { some: { id: origin.quickObservationId } } },
      },
    },
    select: {
      versions: {
        orderBy: latestFirst,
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
  tx: Prisma.TransactionClient,
  year: number,
): Promise<string> => {
  const sequence = await tx.actionSequence.upsert({
    where: { year },
    create: { year, lastNumber: 1 },
    update: { lastNumber: { increment: 1 } },
  });

  return `AC-${year}-${String(sequence.lastNumber).padStart(6, "0")}`;
};

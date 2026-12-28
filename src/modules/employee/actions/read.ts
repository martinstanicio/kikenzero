"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import { actionListInclude } from "@/modules/action/types";
import {
  getActionVisibilityIds,
  getActionVisibilityIdsForResponsibles,
  toActionListItem,
} from "@/modules/action/util";
import { bosEvaluationInclude } from "@/modules/bos-evaluation/types";
import {
  canAccessAllBosEvaluations,
  canReadBosEvaluation,
  getSubordinateIds,
  toBosEvaluationListItem,
} from "@/modules/bos-evaluation/util";
import type {
  EmployeeParticipation,
  EmployeeWithDetails,
  EmployeeWithHierarchy,
} from "@/modules/employee/types";

export const getEmployees = cache(async (): Promise<ActionResponse<EmployeeWithDetails[]>> => {
  if (!(await hasPermissions({ employee: ["read"] }))) forbidden();

  try {
    const employees = await prisma.employee.findMany({
      orderBy: { name: "asc" },
      include: {
        roles: true,
      },
    });

    return { success: true, data: employees };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener los empleados",
        errors: [error],
      },
    };
  }
});

export const getEmployee = cache(
  async (username: number): Promise<ActionResponse<EmployeeWithHierarchy>> => {
    if (!(await hasPermissions({ employee: ["read"] }))) forbidden();

    if (!Number.isSafeInteger(username) || username <= 0) notFound();

    let employee;

    try {
      employee = await prisma.employee.findUnique({
        where: { username },
        include: {
          roles: true,
          supervisor: {
            include: {
              roles: true,
            },
          },
          subordinates: {
            where: {
              active: true,
            },
            include: {
              roles: true,
            },
            orderBy: { name: "asc" },
          },
        },
      });
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener el empleado",
          errors: [error],
        },
      };
    }

    if (!employee) notFound();

    const employeeWithTeam: EmployeeWithHierarchy = {
      ...employee,
      subordinates: employee.subordinates.filter((subordinate) => subordinate.id !== employee.id),
    };

    return { success: true, data: employeeWithTeam };
  },
);

async function getEmployeeIncidentParticipation(employeeId: number) {
  const incidents = await prisma.incident.findMany({
    where: {
      versions: {
        some: {
          OR: [
            { managerId: employeeId },
            { involvedEmployees: { some: { id: employeeId } } },
            { witnessEmployees: { some: { id: employeeId } } },
          ],
        },
      },
    },
    include: {
      versions: {
        orderBy: LATEST_VERSION_ORDER_BY,
        take: 1,
        select: {
          code: true,
          description: true,
          incidentDateTime: true,
          active: true,
          managerId: true,
          involvedEmployees: { select: { id: true } },
          witnessEmployees: { select: { id: true } },
        },
      },
    },
  });

  const activeLatestVersions = incidents
    .flatMap((incident) => {
      const latestVersion = incident.versions[0];
      if (!latestVersion || !latestVersion.active) return [];

      return [{ id: incident.id, ...latestVersion }];
    })
    .toSorted((a, b) => b.incidentDateTime.getTime() - a.incidentDateTime.getTime());

  const involvedIncidents: EmployeeParticipation["involvedIncidents"] = [];
  const witnessIncidents: EmployeeParticipation["witnessIncidents"] = [];
  const managedIncidents: EmployeeParticipation["managedIncidents"] = [];

  for (const incident of activeLatestVersions) {
    const item = {
      id: incident.id,
      code: incident.code,
      description: incident.description,
    };

    if (incident.involvedEmployees.some((employee) => employee.id === employeeId)) {
      involvedIncidents.push(item);
    }

    if (incident.witnessEmployees.some((employee) => employee.id === employeeId)) {
      witnessIncidents.push(item);
    }

    if (incident.managerId === employeeId) {
      managedIncidents.push(item);
    }
  }

  return { involvedIncidents, witnessIncidents, managedIncidents };
}

async function getEmployeeQuickObservationParticipation(employeeId: number, canReview: boolean) {
  const observations = await prisma.quickObservation.findMany({
    where: {
      deletedAt: null,
      OR: [{ createdBy: employeeId }, { reviewedBy: employeeId }],
      ...(canReview ? {} : { status: "aprobado" }),
    },
    include: {
      creator: {
        select: {
          email: true,
          image: true,
          name: true,
        },
      },
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });

  const proposedQuickObservations: EmployeeParticipation["proposedQuickObservations"] = [];
  const reviewedQuickObservations: EmployeeParticipation["reviewedQuickObservations"] = [];

  for (const observation of observations) {
    const item = {
      id: observation.id,
      description: observation.description,
      creator: observation.creator,
    };

    if (observation.createdBy === employeeId) {
      proposedQuickObservations.push(item);
    }

    if (observation.reviewedBy === employeeId) {
      reviewedQuickObservations.push(item);
    }
  }

  return { proposedQuickObservations, reviewedQuickObservations };
}

async function getEmployeeBosParticipation(employeeId: number, viewerId: number) {
  const [canAccessAll, evaluations] = await Promise.all([
    canAccessAllBosEvaluations(),
    prisma.bosEvaluation.findMany({
      where: {
        OR: [{ observedId: employeeId }, { evaluatorId: employeeId }],
      },
      include: bosEvaluationInclude,
      orderBy: [{ evaluationDate: "desc" }, { id: "desc" }],
    }),
  ]);

  const subordinateIds = canAccessAll ? new Set<number>() : await getSubordinateIds(viewerId);

  const observedBosEvaluations: EmployeeParticipation["observedBosEvaluations"] = [];
  const evaluatorBosEvaluations: EmployeeParticipation["evaluatorBosEvaluations"] = [];

  for (const evaluation of evaluations) {
    if (!canReadBosEvaluation(viewerId, canAccessAll, subordinateIds, evaluation)) continue;

    const item = toBosEvaluationListItem(evaluation);

    if (evaluation.observedId === employeeId) {
      observedBosEvaluations.push(item);
    }

    if (evaluation.evaluatorId === employeeId) {
      evaluatorBosEvaluations.push(item);
    }
  }

  return { observedBosEvaluations, evaluatorBosEvaluations };
}

async function getEmployeeActionParticipation(
  employeeId: number,
  viewerId: number,
  canReviewActions: boolean,
) {
  const actions = await prisma.action.findMany({
    where: {
      versions: {
        some: {
          responsibles: {
            some: { id: employeeId },
          },
        },
      },
    },
    include: actionListInclude,
  });

  const mappedActions = actions.flatMap((action) => {
    const mapped = toActionListItem(action);

    return mapped ? [mapped] : [];
  });

  const responsibleIds = mappedActions.flatMap((action) =>
    action.responsibles.map((responsible) => responsible.id),
  );
  const visibilityIdsByResponsible = await getActionVisibilityIds(responsibleIds);

  return mappedActions
    .filter((action) => {
      if (!action.responsibles.some((responsible) => responsible.id === employeeId)) return false;

      const isApproved = action.state === "aprobada";
      const isViewerResponsible = action.responsibles.some(
        (responsible) => responsible.id === viewerId,
      );
      const visibleIds = getActionVisibilityIdsForResponsibles(
        action.responsibles.map((responsible) => responsible.id),
        visibilityIdsByResponsible,
      );

      return isApproved || canReviewActions || isViewerResponsible || visibleIds.has(viewerId);
    })
    .toSorted((a, b) => a.dueDate.getTime() - b.dueDate.getTime());
}

export const getEmployeeParticipation = cache(
  async (employeeId: number): Promise<ActionResponse<EmployeeParticipation>> => {
    if (!(await hasPermissions({ employee: ["read"] }))) forbidden();

    try {
      const [
        user,
        canReadIncidents,
        canReadQuickObservations,
        canReviewQuickObservations,
        canReadBosEvaluations,
        canReadActions,
        canReviewActions,
      ] = await Promise.all([
        getCurrentUser(),
        hasPermissions({ incident: ["read"] }),
        hasPermissions({ "quick-observation": ["read"] }),
        hasPermissions({ "quick-observation": ["review"] }),
        hasPermissions({ "bos-evaluation": ["read"] }),
        hasPermissions({ action: ["read"] }),
        hasPermissions({ action: ["review"] }),
      ]);

      const viewerId = Number(user.id);

      const [incidents, quickObservations, bosEvaluations, responsibleActions] = await Promise.all([
        canReadIncidents
          ? getEmployeeIncidentParticipation(employeeId)
          : { involvedIncidents: [], witnessIncidents: [], managedIncidents: [] },
        canReadQuickObservations
          ? getEmployeeQuickObservationParticipation(employeeId, canReviewQuickObservations)
          : { proposedQuickObservations: [], reviewedQuickObservations: [] },
        canReadBosEvaluations
          ? getEmployeeBosParticipation(employeeId, viewerId)
          : { observedBosEvaluations: [], evaluatorBosEvaluations: [] },
        canReadActions
          ? getEmployeeActionParticipation(employeeId, viewerId, canReviewActions)
          : [],
      ]);

      return {
        success: true,
        data: {
          ...incidents,
          ...quickObservations,
          ...bosEvaluations,
          responsibleActions,
        },
      };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener la participación del empleado",
          errors: [error],
        },
      };
    }
  },
);

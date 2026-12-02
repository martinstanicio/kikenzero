"use server";

import { forbidden, notFound } from "next/navigation";
import { ZodError } from "zod";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import {
  type ActionListFilters,
  type ActionListItem,
  type ActionWithDetails,
  actionListFiltersSchema,
  actionListInclude,
  actionReadInclude,
} from "@/modules/action/types";
import {
  getActionVisibilityIds,
  getActionVisibilityIdsForResponsibles,
} from "@/modules/action/util";

export const getActions = async (
  filters: ActionListFilters = {},
): Promise<ActionResponse<ActionListItem[]>> => {
  if (!(await hasPermissions({ action: ["read"] }))) forbidden();

  try {
    const validatedFilters = actionListFiltersSchema.parse(filters);
    const user = await getCurrentUser();
    const userId = Number(user.id);
    const canReview = await hasPermissions({ action: ["review"] });
    const actions = await prisma.action.findMany({
      include: actionListInclude,
      orderBy: { code: "desc" },
    });
    const responsibleIds = actions.flatMap(
      (action) => action.versions[0]?.responsibles.map((responsible) => responsible.id) ?? [],
    );
    const visibilityIdsByResponsible = await getActionVisibilityIds(responsibleIds);
    const search = validatedFilters.search?.toLocaleLowerCase();

    const visibleActions = actions.filter((action) => {
      const latestVersion = action.versions[0];
      const latestState = action.states[0];

      if (!latestVersion || !latestState) return false;

      const isApproved = latestState.state === "aprobada";
      const isResponsible = latestVersion.responsibles.some(
        (responsible) => responsible.id === userId,
      );
      const actionVisibleEmployeeIds = getActionVisibilityIdsForResponsibles(
        latestVersion.responsibles.map((responsible) => responsible.id),
        visibilityIdsByResponsible,
      );
      const isInHierarchy = actionVisibleEmployeeIds.has(userId);

      if (!isApproved && !canReview && !isResponsible && !isInHierarchy) return false;
      if (validatedFilters.state && latestState.state !== validatedFilters.state) return false;
      if (validatedFilters.assignedToMe && !isResponsible) return false;

      if (
        search &&
        ![action.code, latestVersion.description].some((value) =>
          value.toLocaleLowerCase().includes(search),
        )
      ) {
        return false;
      }

      return true;
    });

    return { success: true, data: visibleActions };
  } catch (error) {
    return {
      success: false,
      data: {
        message:
          error instanceof ZodError
            ? "Parámetros de búsqueda inválidos"
            : "Error al obtener las acciones",
        errors: [error],
      },
    };
  }
};

export const getAction = async (id: number): Promise<ActionResponse<ActionWithDetails>> => {
  if (!(await hasPermissions({ action: ["read"] }))) forbidden();

  let action: ActionWithDetails | null;
  let userId: number;
  let canReview: boolean;
  let canViewModificationHistory: boolean;

  try {
    const user = await getCurrentUser();
    userId = Number(user.id);
    canReview = await hasPermissions({ action: ["review"] });
    canViewModificationHistory = await hasPermissions({ action: ["history"] });
    action = await prisma.action.findUnique({
      where: { id },
      include: actionReadInclude,
    });
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener la acción",
        errors: [error],
      },
    };
  }

  if (!action) notFound();

  const latestVersion = action.versions[0];
  const latestState = action.states[0];

  if (!latestVersion || !latestState) notFound();

  let visibilityIdsByResponsible: Map<number, Set<number>>;

  try {
    visibilityIdsByResponsible = await getActionVisibilityIds(
      latestVersion.responsibles.map((responsible) => responsible.id),
    );
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener la jerarquía de responsables de la acción",
        errors: [error],
      },
    };
  }
  const actionVisibleEmployeeIds = getActionVisibilityIdsForResponsibles(
    latestVersion.responsibles.map((responsible) => responsible.id),
    visibilityIdsByResponsible,
  );
  const isVisible =
    latestState.state === "aprobada" || canReview || actionVisibleEmployeeIds.has(userId);

  if (!isVisible) notFound();

  const mayViewVersions = canViewModificationHistory || actionVisibleEmployeeIds.has(userId);
  const visibleAction = {
    ...action,
    versions: mayViewVersions ? action.versions : action.versions.slice(0, 1),
  };

  return { success: true, data: visibleAction };
};

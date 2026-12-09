"use server";

import { forbidden, notFound } from "next/navigation";
import { ZodError } from "zod";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { formatActionCode } from "@/modules/action/presentation";
import {
  type ActionListFilters,
  type ActionListItem,
  type ActionPayload,
  type ActionWithDetails,
  actionDetailInclude,
  actionListFiltersSchema,
  actionListInclude,
} from "@/modules/action/types";
import {
  getActionVisibilityIds,
  getActionVisibilityIdsForResponsibles,
  toActionListItem,
  toActionWithDetails,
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
      orderBy: { id: "desc" },
    });
    const responsibleIds = actions.flatMap(
      (action) => action.versions[0]?.responsibles.map((responsible) => responsible.id) ?? [],
    );
    const visibilityIdsByResponsible = await getActionVisibilityIds(responsibleIds);
    const search = validatedFilters.search?.toLocaleLowerCase();

    const visibleActions = actions.flatMap((action) => {
      const mappedAction = toActionListItem(action);

      if (!mappedAction) return [];

      const isApproved = mappedAction.state === "aprobada";
      const isResponsible = mappedAction.responsibles.some(
        (responsible) => responsible.id === userId,
      );
      const actionVisibleEmployeeIds = getActionVisibilityIdsForResponsibles(
        mappedAction.responsibles.map((responsible) => responsible.id),
        visibilityIdsByResponsible,
      );
      const isInHierarchy = actionVisibleEmployeeIds.has(userId);

      if (!isApproved && !canReview && !isResponsible && !isInHierarchy) return [];
      if (validatedFilters.state && mappedAction.state !== validatedFilters.state) return [];
      if (validatedFilters.assignedToMe && !isResponsible) return [];

      if (
        search &&
        ![formatActionCode(mappedAction.id), mappedAction.description].some((value) =>
          value.toLocaleLowerCase().includes(search),
        )
      ) {
        return [];
      }

      return [mappedAction];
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

  let action: ActionPayload | null;
  let userId: number;
  let canReview: boolean;

  try {
    const user = await getCurrentUser();
    userId = Number(user.id);
    canReview = await hasPermissions({ action: ["review"] });
    action = await prisma.action.findUnique({
      where: { id },
      include: actionDetailInclude,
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

  const mappedAction = toActionWithDetails(action);

  if (!mappedAction) notFound();

  let visibilityIdsByResponsible: Map<number, Set<number>>;

  try {
    visibilityIdsByResponsible = await getActionVisibilityIds(
      mappedAction.responsibles.map((responsible) => responsible.id),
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
    mappedAction.responsibles.map((responsible) => responsible.id),
    visibilityIdsByResponsible,
  );
  const isVisible =
    mappedAction.state === "aprobada" || canReview || actionVisibleEmployeeIds.has(userId);

  if (!isVisible) notFound();

  return { success: true, data: mappedAction };
};

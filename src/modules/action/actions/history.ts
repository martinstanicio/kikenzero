"use server";

import { forbidden, notFound } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import {
  type ActionPayload,
  type ActionState,
  type ActionVersion,
  actionReadInclude,
} from "@/modules/action/types";
import {
  getActionVisibilityIds,
  getActionVisibilityIdsForResponsibles,
  toActionVersion,
} from "@/modules/action/util";

export const getActionStateHistory = async (id: number): Promise<ActionResponse<ActionState[]>> => {
  if (!(await hasPermissions({ action: ["read"] }))) forbidden();

  let action: ActionPayload | null;

  try {
    action = await findVisibleAction(id);
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener el historial de estados de la acción",
        errors: [error],
      },
    };
  }

  if (!action) notFound();

  return { success: true, data: action.states };
};

export const getActionModificationHistory = async (
  id: number,
): Promise<ActionResponse<ActionVersion[]>> => {
  if (!(await hasPermissions({ action: ["read"] }))) forbidden();

  const user = await getCurrentUser();
  const userId = Number(user.id);
  const hasHistoryPermission = await hasPermissions({ action: ["history"] });
  let action: ActionPayload | null;

  try {
    action = await prisma.action.findUnique({
      where: { id },
      include: actionReadInclude,
    });
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener el historial de modificaciones de la acción",
        errors: [error],
      },
    };
  }

  if (!action) notFound();

  const latestVersion = action.versions[0];
  const responsibleIds = latestVersion?.responsibles.map((responsible) => responsible.id) ?? [];
  let visibilityIdsByResponsible: Map<number, Set<number>>;

  try {
    visibilityIdsByResponsible = await getActionVisibilityIds(responsibleIds);
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener la jerarquía del historial de modificaciones",
        errors: [error],
      },
    };
  }

  const visibleEmployeeIds = getActionVisibilityIdsForResponsibles(
    responsibleIds,
    visibilityIdsByResponsible,
  );

  if (!hasHistoryPermission && !visibleEmployeeIds.has(userId)) notFound();

  return { success: true, data: action.versions.map(toActionVersion) };
};

const findVisibleAction = async (id: number): Promise<ActionPayload | null> => {
  const user = await getCurrentUser();
  const userId = Number(user.id);
  const canReview = await hasPermissions({ action: ["review"] });
  const action = await prisma.action.findUnique({
    where: { id },
    include: actionReadInclude,
  });

  if (!action) return null;

  const latestVersion = action.versions[0];
  const latestState = action.states[0];

  if (!latestVersion || !latestState) return null;

  const visibilityIdsByResponsible = await getActionVisibilityIds(
    latestVersion.responsibles.map((responsible) => responsible.id),
  );
  const visibleEmployeeIds = getActionVisibilityIdsForResponsibles(
    latestVersion.responsibles.map((responsible) => responsible.id),
    visibilityIdsByResponsible,
  );
  const isVisible = latestState.state === "aprobada" || canReview || visibleEmployeeIds.has(userId);

  if (!isVisible) return null;

  return action;
};

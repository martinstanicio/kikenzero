"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import {
  type ActionWithDetails,
  actionReadInclude,
  updateActionSchema,
} from "@/modules/action/types";
import {
  ActionAuthorizationError,
  ActionRuleError,
  validateActionAttachments,
  validateActionQuickObservations,
  validateActionRelations,
} from "@/modules/action/util";

const latestFirst = [{ updatedAt: "desc" as const }, { id: "desc" as const }];

export const updateAction = async (
  id: number,
  data: unknown,
): Promise<ActionResponse<ActionWithDetails>> => {
  if (!(await hasPermissions({ action: ["read"] }))) forbidden();

  const canEditAllFields = await hasPermissions({ action: ["update"] });
  const isHse = await hasPermissions({ action: ["review"] });

  try {
    const user = await getCurrentUser();
    const userId = Number(user.id);
    const validated = updateActionSchema.parse(data);
    const hasScopeChanges = [
      "description",
      "responsibleIds",
      "incidentIds",
      "quickObservationIds",
    ].some((key) => key in validated);

    if (!canEditAllFields && hasScopeChanges) throw new ActionAuthorizationError();

    const action = await prisma.$transaction(
      async (tx) => {
        const existing = await tx.action.findUnique({
          where: { id },
          include: {
            versions: {
              orderBy: latestFirst,
              take: 1,
              include: {
                responsibles: { select: { id: true } },
                incidents: { select: { id: true } },
                quickObservations: { select: { id: true } },
                attachments: { select: { id: true } },
              },
            },
            states: {
              orderBy: latestFirst,
              take: 1,
              select: { state: true },
            },
          },
        });
        const latestVersion = existing?.versions[0];
        const latestState = existing?.states[0];

        if (!existing || !latestVersion || !latestState) {
          throw new ActionRuleError("Acción no encontrada");
        }

        if (latestState.state !== "abierta" && latestState.state !== "rechazada") {
          throw new ActionRuleError("La acción solo puede modificarse si está abierta o rechazada");
        }

        const isResponsible = latestVersion.responsibles.some(
          (responsible) => responsible.id === userId,
        );

        if (!canEditAllFields && (!isResponsible || isHse)) throw new ActionAuthorizationError();

        const responsibleIds =
          validated.responsibleIds ??
          latestVersion.responsibles.map((responsible) => responsible.id);
        const incidentIds =
          validated.incidentIds ?? latestVersion.incidents.map((incident) => incident.id);
        const quickObservationIds =
          validated.quickObservationIds ??
          latestVersion.quickObservations.map((observation) => observation.id);
        const attachmentIds =
          validated.attachmentIds ?? latestVersion.attachments.map((attachment) => attachment.id);
        const description = validated.description ?? latestVersion.description;

        if (hasScopeChanges) {
          await validateActionRelations(
            tx,
            responsibleIds,
            incidentIds,
            quickObservationIds,
            attachmentIds,
          );
        } else {
          await validateActionQuickObservations(tx, quickObservationIds);
          await validateActionAttachments(tx, attachmentIds);
        }

        await tx.actionVersion.create({
          data: {
            actionId: id,
            description,
            updatedBy: userId,
            responsibles: {
              connect: responsibleIds.map((responsibleId) => ({ id: responsibleId })),
            },
            incidents: { connect: incidentIds.map((incidentId) => ({ id: incidentId })) },
            quickObservations: {
              connect: quickObservationIds.map((observationId) => ({ id: observationId })),
            },
            attachments: { connect: attachmentIds.map((attachmentId) => ({ id: attachmentId })) },
          },
        });

        return tx.action.findUniqueOrThrow({
          where: { id },
          include: actionReadInclude,
        });
      },
      { isolationLevel: "Serializable" },
    );

    revalidatePath("/acciones");
    revalidatePath(`/acciones/${id}`);
    revalidatePath("/");

    return { success: true, data: action };
  } catch (error) {
    if (error instanceof ActionAuthorizationError) forbidden();

    if (error instanceof z.ZodError) {
      return {
        success: false,
        data: {
          message: error.issues[0]?.message || "Error de validación",
          errors: error.issues,
        },
      };
    }

    return {
      success: false,
      data: {
        message: error instanceof ActionRuleError ? error.message : "Error al modificar la acción",
        errors: error instanceof ActionRuleError ? [] : [error],
      },
    };
  }
};

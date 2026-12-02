"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import {
  type ActionWithDetails,
  actionDetailInclude,
  actionTransitionSchema,
} from "@/modules/action/types";
import {
  ActionAuthorizationError,
  ActionRuleError,
  toActionWithDetails,
  validateActionAttachments,
} from "@/modules/action/util";

export const submitAction = async (
  id: number,
  data: unknown = {},
): Promise<ActionResponse<ActionWithDetails>> => {
  if (!(await hasPermissions({ action: ["submit"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const userId = Number(user.id);
    const validated = actionTransitionSchema.parse(data);
    const notes = validated.notes?.trim() || null;
    const attachmentIds = validated.attachmentIds ?? [];

    const action = await prisma.$transaction(
      async (tx) => {
        const existing = await tx.action.findUnique({
          where: { id },
          include: {
            versions: {
              orderBy: LATEST_VERSION_ORDER_BY,
              take: 1,
              include: { responsibles: { select: { id: true } } },
            },
            states: {
              orderBy: LATEST_VERSION_ORDER_BY,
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
          throw new ActionRuleError(
            "Solo se pueden enviar a revisión acciones abiertas o rechazadas",
          );
        }

        if (latestState.state === "rechazada" && (!notes || notes.length === 0)) {
          throw new ActionRuleError(
            "Debe indicar qué se corrigió antes de reenviar una acción rechazada",
          );
        }

        if (!latestVersion.responsibles.some((responsible) => responsible.id === userId)) {
          throw new ActionAuthorizationError();
        }

        await validateActionAttachments(tx, attachmentIds);
        await tx.actionState.create({
          data: {
            actionId: id,
            state: "en_revision",
            notes,
            updatedBy: userId,
            attachments: { connect: attachmentIds.map((attachmentId) => ({ id: attachmentId })) },
          },
        });

        return tx.action.findUniqueOrThrow({
          where: { id },
          include: actionDetailInclude,
        });
      },
      { isolationLevel: "Serializable" },
    );

    const mappedAction = toActionWithDetails(action);

    if (!mappedAction) throw new ActionRuleError("Acción no encontrada");

    revalidatePath("/acciones");
    revalidatePath(`/acciones/${id}`);
    revalidatePath("/");

    return { success: true, data: mappedAction };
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
        message:
          error instanceof ActionRuleError ? error.message : "Error al enviar la acción a revisión",
        errors: error instanceof ActionRuleError ? [] : [error],
      },
    };
  }
};

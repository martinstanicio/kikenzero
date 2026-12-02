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
  actionTransitionSchema,
} from "@/modules/action/types";
import {
  ActionAuthorizationError,
  ActionRuleError,
  validateActionAttachments,
} from "@/modules/action/util";

const latestFirst = [{ updatedAt: "desc" as const }, { id: "desc" as const }];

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
              orderBy: latestFirst,
              take: 1,
              include: { responsibles: { select: { id: true } } },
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
        message:
          error instanceof ActionRuleError ? error.message : "Error al enviar la acción a revisión",
        errors: error instanceof ActionRuleError ? [] : [error],
      },
    };
  }
};

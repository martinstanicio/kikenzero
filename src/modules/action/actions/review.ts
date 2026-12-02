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
  actionReviewSchema,
} from "@/modules/action/types";
import {
  ActionRuleError,
  toActionWithDetails,
  validateActionAttachments,
} from "@/modules/action/util";

export const reviewAction = async (
  id: number,
  data: unknown,
): Promise<ActionResponse<ActionWithDetails>> => {
  if (!(await hasPermissions({ action: ["review"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const userId = Number(user.id);
    const validated = actionReviewSchema.parse(data);
    const notes = validated.notes?.trim() || null;
    const attachmentIds = validated.attachmentIds ?? [];

    if (validated.state === "rechazada" && !notes) {
      throw new ActionRuleError("Debe indicar las observaciones del rechazo");
    }

    const action = await prisma.$transaction(
      async (tx) => {
        const existing = await tx.action.findUnique({
          where: { id },
          include: {
            states: {
              orderBy: LATEST_VERSION_ORDER_BY,
              take: 1,
              select: { state: true },
            },
          },
        });
        const latestState = existing?.states[0];

        if (!existing || !latestState) throw new ActionRuleError("Acción no encontrada");
        if (latestState.state !== "en_revision") {
          throw new ActionRuleError("Solo se pueden evaluar acciones en revisión");
        }

        await validateActionAttachments(tx, attachmentIds);
        await tx.actionState.create({
          data: {
            actionId: id,
            state: validated.state,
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
        message: error instanceof ActionRuleError ? error.message : "Error al revisar la acción",
        errors: error instanceof ActionRuleError ? [] : [error],
      },
    };
  }
};

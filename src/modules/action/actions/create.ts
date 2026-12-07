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
  actionDetailInclude,
  createActionSchema,
} from "@/modules/action/types";
import {
  ActionRuleError,
  getNextActionCode,
  toActionWithDetails,
  validateActionRelations,
} from "@/modules/action/util";

export const createAction = async (data: unknown): Promise<ActionResponse<ActionWithDetails>> => {
  if (!(await hasPermissions({ action: ["create"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const validated = createActionSchema.parse(data);
    const userId = Number(user.id);
    const now = new Date();

    const action = await prisma.$transaction(
      async (tx) => {
        await validateActionRelations(
          validated.responsibleIds,
          validated.incidentIds,
          validated.quickObservationIds,
          validated.attachmentIds,
          validated.bosEvaluationIds,
        );

        const code = await getNextActionCode(now.getFullYear(), tx);

        return tx.action.create({
          data: {
            code,
            versions: {
              create: {
                description: validated.description,
                dueDate: validated.dueDate,
                updatedAt: now,
                updater: { connect: { id: userId } },
                responsibles: {
                  connect: validated.responsibleIds.map((id) => ({ id })),
                },
                incidents: {
                  connect: validated.incidentIds.map((id) => ({ id })),
                },
                quickObservations: {
                  connect: validated.quickObservationIds.map((id) => ({ id })),
                },
                bosEvaluations: {
                  connect: validated.bosEvaluationIds.map((id) => ({ id })),
                },
                attachments: {
                  connect: validated.attachmentIds.map((id) => ({ id })),
                },
              },
            },
            states: {
              create: {
                state: "abierta",
                updatedAt: now,
                updater: { connect: { id: userId } },
              },
            },
          },
          include: actionDetailInclude,
        });
      },
      { isolationLevel: "Serializable" },
    );

    const mappedAction = toActionWithDetails(action);

    if (!mappedAction) throw new ActionRuleError("Error al crear la acción");

    revalidatePath("/acciones");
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
        message: error instanceof ActionRuleError ? error.message : "Error al crear la acción",
        errors: error instanceof ActionRuleError ? [] : [error],
      },
    };
  }
};

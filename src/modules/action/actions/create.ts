"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { type ActionWithDetails, createActionSchema } from "@/modules/action/types";
import { ActionRuleError, getNextActionCode, validateActionRelations } from "@/modules/action/util";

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
          tx,
          validated.responsibleIds,
          validated.incidentIds,
          validated.quickObservationIds,
          validated.attachmentIds,
        );

        const code = await getNextActionCode(tx, now.getFullYear());

        return tx.action.create({
          data: {
            code,
            versions: {
              create: {
                description: validated.description,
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
          include: {
            versions: {
              orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
              include: {
                updater: { select: { id: true, name: true } },
                responsibles: { select: { id: true, name: true, active: true } },
                incidents: {
                  include: {
                    versions: {
                      orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
                      take: 1,
                      select: { id: true, title: true, active: true },
                    },
                  },
                },
                quickObservations: {
                  select: { id: true, code: true, status: true, deletedAt: true },
                },
                attachments: true,
              },
            },
            states: {
              orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
              include: {
                updater: { select: { id: true, name: true } },
                attachments: true,
              },
            },
          },
        });
      },
      { isolationLevel: "Serializable" },
    );

    revalidatePath("/acciones");
    revalidatePath("/");

    return { success: true, data: action };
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

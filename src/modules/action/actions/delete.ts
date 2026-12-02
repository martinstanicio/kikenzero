"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import { ActionRuleError } from "@/modules/action/util";

export const deleteAction = async (
  id: number,
): Promise<ActionResponse<{ id: number; code: string }>> => {
  if (!(await hasPermissions({ action: ["delete"] }))) forbidden();

  try {
    const deletedAction = await prisma.$transaction(
      async (tx) => {
        const action = await tx.action.findUnique({
          where: { id },
          include: {
            states: {
              orderBy: LATEST_VERSION_ORDER_BY,
              take: 1,
              select: { state: true },
            },
          },
        });
        const currentState = action?.states[0]?.state;

        if (!action || !currentState) throw new ActionRuleError("Acción no encontrada");
        if (currentState !== "abierta") {
          throw new ActionRuleError("Solo se pueden eliminar acciones que estén abiertas");
        }

        await tx.actionState.deleteMany({ where: { actionId: id } });
        await tx.actionVersion.deleteMany({ where: { actionId: id } });
        await tx.action.delete({ where: { id } });

        return { id: action.id, code: action.code };
      },
      { isolationLevel: "Serializable" },
    );

    revalidatePath("/acciones");
    revalidatePath("/");

    return { success: true, data: deletedAction };
  } catch (error) {
    return {
      success: false,
      data: {
        message: error instanceof ActionRuleError ? error.message : "Error al eliminar la acción",
        errors: error instanceof ActionRuleError ? [] : [error],
      },
    };
  }
};

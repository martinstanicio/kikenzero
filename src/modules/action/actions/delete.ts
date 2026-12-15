"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import { ActionRuleError } from "@/modules/action/util";
import { deleteFileIfUnreferenced } from "@/modules/file/storage";

export const deleteAction = async (id: number): Promise<ActionResponse<{ id: number }>> => {
  if (!(await hasPermissions({ action: ["delete"] }))) forbidden();

  try {
    let attachedFileIds: number[] = [];

    const deletedAction = await prisma.$transaction(
      async (tx) => {
        const action = await tx.action.findUnique({
          where: { id },
          include: {
            versions: {
              select: {
                attachments: { select: { id: true } },
              },
            },
            states: {
              orderBy: LATEST_VERSION_ORDER_BY,
              select: {
                state: true,
                attachments: { select: { id: true } },
              },
            },
          },
        });
        const currentState = action?.states[0]?.state;

        if (!action || !currentState) throw new ActionRuleError("Acción no encontrada");
        if (currentState !== "abierta") {
          throw new ActionRuleError("Solo se pueden eliminar acciones que estén abiertas");
        }

        attachedFileIds = Array.from(
          new Set([
            ...action.versions.flatMap((version) => version.attachments.map((file) => file.id)),
            ...action.states.flatMap((state) => state.attachments.map((file) => file.id)),
          ]),
        );

        await tx.actionState.deleteMany({ where: { actionId: id } });
        await tx.actionVersion.deleteMany({ where: { actionId: id } });
        await tx.action.delete({ where: { id } });

        return { id: action.id };
      },
      { isolationLevel: "Serializable" },
    );

    revalidatePath("/acciones");
    revalidatePath("/");

    if (attachedFileIds.length > 0) {
      await Promise.allSettled(attachedFileIds.map((fileId) => deleteFileIfUnreferenced(fileId)));
    }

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

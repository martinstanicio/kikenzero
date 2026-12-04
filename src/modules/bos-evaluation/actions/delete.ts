"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { BosEvaluationRuleError } from "@/modules/bos-evaluation/util";

export const deleteBosEvaluation = async (id: number): Promise<ActionResponse<{ id: number }>> => {
  if (!(await hasPermissions({ "bos-evaluation": ["delete"] }))) forbidden();

  try {
    const result = await prisma.$transaction(
      async (tx) => {
        const existing = await tx.bosEvaluation.findUnique({
          where: { id },
          select: {
            id: true,
            bosTemplate: { select: { code: true } },
            _count: { select: { actionVersions: true } },
          },
        });

        if (!existing) {
          throw new BosEvaluationRuleError("Evaluación BOS no encontrada");
        }

        if (existing._count.actionVersions > 0) {
          throw new BosEvaluationRuleError(
            "No se puede eliminar una evaluación BOS vinculada a una acción",
          );
        }

        await tx.bosEvaluationItem.deleteMany({ where: { bosEvaluationId: id } });
        await tx.bosEvaluation.delete({ where: { id } });

        return {
          id: existing.id,
          templateCode: existing.bosTemplate.code,
        };
      },
      { isolationLevel: "Serializable" },
    );

    revalidatePath("/bos");
    revalidatePath(`/bos/${result.templateCode}`);
    revalidatePath("/acciones/nueva");

    return { success: true, data: { id: result.id } };
  } catch (error) {
    return {
      success: false,
      data: {
        message:
          error instanceof BosEvaluationRuleError
            ? error.message
            : "Error al eliminar la evaluación BOS",
        errors: error instanceof BosEvaluationRuleError ? [] : [error],
      },
    };
  }
};

"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { InjuryConsequence } from "@/modules/injury-consequence/types";
import { toInjuryConsequence } from "@/modules/injury-consequence/util";

export const deleteInjuryConsequence = async (
  id: number,
): Promise<ActionResponse<InjuryConsequence>> => {
  if (!(await hasPermissions({ "injury-consequence": ["delete"] }))) forbidden();

  try {
    const result = await prisma.$transaction(
      async (tx): Promise<ActionResponse<InjuryConsequence>> => {
        const entity = await tx.injuryConsequence.findUnique({
          where: { id },
          include: {
            versions: {
              orderBy: LATEST_VERSION_ORDER_BY,
              take: 1,
            },
            _count: {
              select: { risks: true },
            },
          },
        });

        const latestVersion = entity?.versions[0];

        if (!entity || !latestVersion) {
          return {
            success: false,
            data: {
              message: "Registro no encontrado",
              errors: [],
            },
          };
        }

        const usageCount = entity._count.risks;

        if (usageCount > 0) {
          return {
            success: false,
            data: {
              message:
                "No se puede eliminar la consecuencia de lesión porque está referenciado por otros registros.",
              errors: [],
            },
          };
        }

        await tx.injuryConsequenceVersion.deleteMany({ where: { injuryConsequenceId: id } });
        await tx.injuryConsequence.delete({ where: { id } });

        return {
          success: true,
          data: toInjuryConsequence(id, latestVersion),
        };
      },
    );

    if (!result.success) return result;

    revalidatePath("/config/consecuencias-de-lesion");

    return result;
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar la consecuencia de lesión",
        errors: [error],
      },
    };
  }
};

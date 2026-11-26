"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { PotentialHarm } from "@/modules/potential-harm/types";
import { toPotentialHarm } from "@/modules/potential-harm/util";

export const deletePotentialHarm = async (id: number): Promise<ActionResponse<PotentialHarm>> => {
  if (!(await hasPermissions({ "potential-harm": ["delete"] }))) forbidden();

  try {
    const result = await prisma.$transaction(async (tx): Promise<ActionResponse<PotentialHarm>> => {
      const entity = await tx.potentialHarm.findUnique({
        where: { id },
        include: {
          versions: {
            orderBy: LATEST_VERSION_ORDER_BY,
            take: 1,
          },
          _count: {
            select: { quickObservations: true, risks: true },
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

      const usageCount = entity._count.quickObservations + entity._count.risks;

      if (usageCount > 0) {
        return {
          success: false,
          data: {
            message:
              "No se puede eliminar el daño potencial porque está referenciado por otros registros.",
            errors: [],
          },
        };
      }

      await tx.potentialHarmVersion.deleteMany({ where: { potentialHarmId: id } });
      await tx.potentialHarm.delete({ where: { id } });

      return {
        success: true,
        data: toPotentialHarm(id, latestVersion),
      };
    });

    if (!result.success) return result;

    revalidatePath("/config/danos-potenciales");
    revalidatePath("/observaciones-rapidas/nueva");

    return result;
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar el daño potencial",
        errors: [error],
      },
    };
  }
};

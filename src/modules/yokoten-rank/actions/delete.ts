"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { YokotenRank } from "@/modules/yokoten-rank/types";
import { toYokotenRank } from "@/modules/yokoten-rank/util";

export const deleteYokotenRank = async (id: number): Promise<ActionResponse<YokotenRank>> => {
  if (!(await hasPermissions({ "yokoten-rank": ["delete"] }))) forbidden();

  try {
    const result = await prisma.$transaction(async (tx): Promise<ActionResponse<YokotenRank>> => {
      const entity = await tx.yokotenRank.findUnique({
        where: { id },
        include: {
          versions: {
            orderBy: LATEST_VERSION_ORDER_BY,
            take: 1,
          },
          _count: {
            select: { incidentVersions: true },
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

      const usageCount = entity._count.incidentVersions;

      if (usageCount > 0) {
        return {
          success: false,
          data: {
            message:
              "No se puede eliminar el rango de Yokoten porque está referenciado por otros registros.",
            errors: [],
          },
        };
      }

      await tx.yokotenRankVersion.deleteMany({ where: { yokotenRankId: id } });
      await tx.yokotenRank.delete({ where: { id } });

      return {
        success: true,
        data: toYokotenRank(id, latestVersion),
      };
    });

    if (!result.success) return result;

    revalidatePath("/config/rangos-de-yokoten");
    revalidatePath("/incidentes/nuevo");

    return result;
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar el rango de Yokoten",
        errors: [error],
      },
    };
  }
};

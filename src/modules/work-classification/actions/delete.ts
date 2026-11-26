"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { WorkClassification } from "@/modules/work-classification/types";
import { toWorkClassification } from "@/modules/work-classification/util";

export const deleteWorkClassification = async (
  id: number,
): Promise<ActionResponse<WorkClassification>> => {
  if (!(await hasPermissions({ "work-classification": ["delete"] }))) forbidden();

  try {
    const result = await prisma.$transaction(
      async (tx): Promise<ActionResponse<WorkClassification>> => {
        const entity = await tx.workClassification.findUnique({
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
                "No se puede eliminar la clasificación de trabajo porque está referenciado por otros registros.",
              errors: [],
            },
          };
        }

        await tx.workClassificationVersion.deleteMany({ where: { workClassificationId: id } });
        await tx.workClassification.delete({ where: { id } });

        return {
          success: true,
          data: toWorkClassification(id, latestVersion),
        };
      },
    );

    if (!result.success) return result;

    revalidatePath("/config/clasificaciones-de-trabajo");
    revalidatePath("/incidentes/nuevo");

    return result;
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar la clasificación de trabajo",
        errors: [error],
      },
    };
  }
};

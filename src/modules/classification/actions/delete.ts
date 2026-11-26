"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { Classification } from "@/modules/classification/types";
import { toClassification } from "@/modules/classification/util";

export const deleteClassification = async (id: number): Promise<ActionResponse<Classification>> => {
  if (!(await hasPermissions({ classification: ["delete"] }))) forbidden();

  try {
    const result = await prisma.$transaction(
      async (tx): Promise<ActionResponse<Classification>> => {
        const entity = await tx.classification.findUnique({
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
                "No se puede eliminar la clasificación porque está referenciado por otros registros.",
              errors: [],
            },
          };
        }

        await tx.classificationVersion.deleteMany({ where: { classificationId: id } });
        await tx.classification.delete({ where: { id } });

        return {
          success: true,
          data: toClassification(id, latestVersion),
        };
      },
    );

    if (!result.success) return result;

    revalidatePath("/config/clasificaciones");
    revalidatePath("/incidentes/nuevo");

    return result;
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar la clasificación",
        errors: [error],
      },
    };
  }
};

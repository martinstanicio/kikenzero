"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { DegreeOfInjury } from "@/modules/degree-of-injury/types";
import { toDegreeOfInjury } from "@/modules/degree-of-injury/util";

export const deleteDegreeOfInjury = async (id: number): Promise<ActionResponse<DegreeOfInjury>> => {
  if (!(await hasPermissions({ "degree-of-injury": ["delete"] }))) forbidden();

  try {
    const result = await prisma.$transaction(
      async (tx): Promise<ActionResponse<DegreeOfInjury>> => {
        const entity = await tx.degreeOfInjury.findUnique({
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
                "No se puede eliminar el grado de lesión porque está referenciado por otros registros.",
              errors: [],
            },
          };
        }

        await tx.degreeOfInjuryVersion.deleteMany({ where: { degreeOfInjuryId: id } });
        await tx.degreeOfInjury.delete({ where: { id } });

        return {
          success: true,
          data: toDegreeOfInjury(id, latestVersion),
        };
      },
    );

    if (!result.success) return result;

    revalidatePath("/config/grados-de-lesion");
    revalidatePath("/incidentes/nuevo");

    return result;
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar el grado de lesión",
        errors: [error],
      },
    };
  }
};

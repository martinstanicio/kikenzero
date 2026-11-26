"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { EmploymentType } from "@/modules/employment-type/types";
import { toEmploymentType } from "@/modules/employment-type/util";

export const deleteEmploymentType = async (id: number): Promise<ActionResponse<EmploymentType>> => {
  if (!(await hasPermissions({ "employment-type": ["delete"] }))) forbidden();

  try {
    const result = await prisma.$transaction(
      async (tx): Promise<ActionResponse<EmploymentType>> => {
        const entity = await tx.employmentType.findUnique({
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
                "No se puede eliminar el tipo de empleo porque está referenciado por otros registros.",
              errors: [],
            },
          };
        }

        await tx.employmentTypeVersion.deleteMany({ where: { employmentTypeId: id } });
        await tx.employmentType.delete({ where: { id } });

        return {
          success: true,
          data: toEmploymentType(id, latestVersion),
        };
      },
    );

    if (!result.success) return result;

    revalidatePath("/config/tipos-de-empleo");
    revalidatePath("/incidentes/nuevo");

    return result;
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar el tipo de empleo",
        errors: [error],
      },
    };
  }
};

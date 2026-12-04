"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { Department } from "@/modules/department/types";
import { toDepartment } from "@/modules/department/util";

export const deleteDepartment = async (id: number): Promise<ActionResponse<Department>> => {
  if (!(await hasPermissions({ department: ["delete"] }))) forbidden();

  try {
    const result = await prisma.$transaction(async (tx): Promise<ActionResponse<Department>> => {
      const entity = await tx.department.findUnique({
        where: { id },
        include: {
          versions: {
            orderBy: LATEST_VERSION_ORDER_BY,
            take: 1,
          },
          _count: {
            select: { incidentVersions: true, quickObservations: true, bosEvaluations: true },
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

      const usageCount =
        entity._count.incidentVersions +
        entity._count.quickObservations +
        entity._count.bosEvaluations;

      if (usageCount > 0) {
        return {
          success: false,
          data: {
            message:
              "No se puede eliminar el departamento porque está referenciado por otros registros.",
            errors: [],
          },
        };
      }

      await tx.departmentVersion.deleteMany({ where: { departmentId: id } });
      await tx.department.delete({ where: { id } });

      return {
        success: true,
        data: toDepartment(id, latestVersion),
      };
    });

    if (!result.success) return result;

    revalidatePath("/config/departamentos");
    revalidatePath("/incidentes/nuevo");
    revalidatePath("/observaciones-rapidas/nueva");
    revalidatePath("/bos");

    return result;
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar el departamento",
        errors: [error],
      },
    };
  }
};

"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { Severity } from "@/modules/severity/types";
import { toSeverity } from "@/modules/severity/util";

export const deleteSeverity = async (id: number): Promise<ActionResponse<Severity>> => {
  if (!(await hasPermissions({ severity: ["delete"] }))) forbidden();

  try {
    const result = await prisma.$transaction(async (tx): Promise<ActionResponse<Severity>> => {
      const entity = await tx.severity.findUnique({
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

      if (entity._count.incidentVersions > 0) {
        return {
          success: false,
          data: {
            message:
              "No se puede eliminar la severidad porque está referenciada por uno o más incidentes.",
            errors: [],
          },
        };
      }

      await tx.severityVersion.deleteMany({ where: { severityId: id } });
      await tx.severity.delete({ where: { id } });

      return {
        success: true,
        data: toSeverity(id, latestVersion),
      };
    });

    if (!result.success) return result;

    revalidatePath("/config/severidad");
    revalidatePath("/incidentes/nuevo");
    revalidatePath("/incidentes");
    revalidatePath("/");

    return result;
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar la severidad",
        errors: [error],
      },
    };
  }
};

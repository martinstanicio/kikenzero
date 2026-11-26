"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { JobType } from "@/modules/job-type/types";
import { toJobType } from "@/modules/job-type/util";

export const deleteJobType = async (id: number): Promise<ActionResponse<JobType>> => {
  if (!(await hasPermissions({ "job-type": ["delete"] }))) forbidden();

  try {
    const result = await prisma.$transaction(async (tx): Promise<ActionResponse<JobType>> => {
      const entity = await tx.jobType.findUnique({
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
              "No se puede eliminar el tipo de trabajo porque está referenciado por otros registros.",
            errors: [],
          },
        };
      }

      await tx.jobTypeVersion.deleteMany({ where: { jobTypeId: id } });
      await tx.jobType.delete({ where: { id } });

      return {
        success: true,
        data: toJobType(id, latestVersion),
      };
    });

    if (!result.success) return result;

    revalidatePath("/config/tipos-de-trabajo");
    revalidatePath("/incidentes/nuevo");

    return result;
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar el tipo de trabajo",
        errors: [error],
      },
    };
  }
};

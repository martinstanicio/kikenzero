"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { CorporateSafetyProgram } from "@/modules/corporate-safety-program/types";
import { toCorporateSafetyProgram } from "@/modules/corporate-safety-program/util";

export const deleteCorporateSafetyProgram = async (
  id: number,
): Promise<ActionResponse<CorporateSafetyProgram>> => {
  if (!(await hasPermissions({ "corporate-safety-program": ["delete"] }))) forbidden();

  try {
    const result = await prisma.$transaction(
      async (tx): Promise<ActionResponse<CorporateSafetyProgram>> => {
        const entity = await tx.corporateSafetyProgram.findUnique({
          where: { id },
          include: {
            versions: {
              orderBy: LATEST_VERSION_ORDER_BY,
              take: 1,
            },
            _count: {
              select: { hazards: true },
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

        const usageCount = entity._count.hazards;

        if (usageCount > 0) {
          return {
            success: false,
            data: {
              message:
                "No se puede eliminar el programa corporativo de seguridad porque está referenciado por otros registros.",
              errors: [],
            },
          };
        }

        await tx.corporateSafetyProgramVersion.deleteMany({
          where: { corporateSafetyProgramId: id },
        });
        await tx.corporateSafetyProgram.delete({ where: { id } });

        return {
          success: true,
          data: toCorporateSafetyProgram(id, latestVersion),
        };
      },
    );

    if (!result.success) return result;

    revalidatePath("/config/programas-corporativos-de-seguridad");

    return result;
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar el programa corporativo de seguridad",
        errors: [error],
      },
    };
  }
};

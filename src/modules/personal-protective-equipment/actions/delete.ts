"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { PersonalProtectiveEquipment } from "@/modules/personal-protective-equipment/types";
import { toPersonalProtectiveEquipment } from "@/modules/personal-protective-equipment/util";

export const deletePersonalProtectiveEquipment = async (
  id: number,
): Promise<ActionResponse<PersonalProtectiveEquipment>> => {
  if (!(await hasPermissions({ "personal-protective-equipment": ["delete"] }))) forbidden();

  try {
    const result = await prisma.$transaction(
      async (tx): Promise<ActionResponse<PersonalProtectiveEquipment>> => {
        const entity = await tx.personalProtectiveEquipment.findUnique({
          where: { id },
          include: {
            versions: {
              orderBy: LATEST_VERSION_ORDER_BY,
              take: 1,
            },
            _count: {
              select: { risks: true },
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

        const usageCount = entity._count.risks;

        if (usageCount > 0) {
          return {
            success: false,
            data: {
              message:
                "No se puede eliminar el elemento de protección personal porque está referenciado por otros registros.",
              errors: [],
            },
          };
        }

        await tx.personalProtectiveEquipmentVersion.deleteMany({
          where: { personalProtectiveEquipmentId: id },
        });
        await tx.personalProtectiveEquipment.delete({ where: { id } });

        return {
          success: true,
          data: toPersonalProtectiveEquipment(id, latestVersion),
        };
      },
    );

    if (!result.success) return result;

    revalidatePath("/config/elementos-de-proteccion-personal");

    return result;
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar el elemento de protección personal",
        errors: [error],
      },
    };
  }
};

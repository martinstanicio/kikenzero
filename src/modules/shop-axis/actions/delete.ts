"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { ShopAxis } from "@/modules/shop-axis/types";
import { toShopAxis } from "@/modules/shop-axis/util";

export const deleteShopAxis = async (id: number): Promise<ActionResponse<ShopAxis>> => {
  if (!(await hasPermissions({ "shop-axis": ["delete"] }))) forbidden();

  try {
    const result = await prisma.$transaction(async (tx): Promise<ActionResponse<ShopAxis>> => {
      const entity = await tx.shopAxis.findUnique({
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
              "No se puede eliminar el eje de planta porque está referenciado por otros registros.",
            errors: [],
          },
        };
      }

      await tx.shopAxisVersion.deleteMany({ where: { shopAxisId: id } });
      await tx.shopAxis.delete({ where: { id } });

      return {
        success: true,
        data: toShopAxis(id, latestVersion),
      };
    });

    if (!result.success) return result;

    revalidatePath("/config/ejes-de-planta");
    revalidatePath("/incidentes/nuevo");

    return result;
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar el eje de planta",
        errors: [error],
      },
    };
  }
};

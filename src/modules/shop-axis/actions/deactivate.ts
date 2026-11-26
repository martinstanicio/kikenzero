"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { ShopAxis } from "@/modules/shop-axis/types";
import { toShopAxis } from "@/modules/shop-axis/util";

export const deactivateShopAxis = async (id: number): Promise<ActionResponse<ShopAxis>> => {
  if (!(await hasPermissions({ "shop-axis": ["deactivate"] }))) forbidden();

  try {
    const user = await getCurrentUser();

    const result = await prisma.$transaction(async (tx): Promise<ActionResponse<ShopAxis>> => {
      const latestVersion = await tx.shopAxisVersion.findFirst({
        where: { shopAxisId: id },
        orderBy: LATEST_VERSION_ORDER_BY,
      });

      if (!latestVersion) {
        return {
          success: false,
          data: {
            message: "Registro no encontrado",
            errors: [],
          },
        };
      }

      if (!latestVersion.active) {
        return {
          success: false,
          data: {
            message: "El registro ya se encuentra desactivado",
            errors: [],
          },
        };
      }

      const deactivatedVersion = await tx.shopAxisVersion.create({
        data: {
          shopAxisId: id,
          name: latestVersion.name,
          active: false,
          updatedAt: new Date(),
          updatedBy: Number(user.id),
        },
      });

      return {
        success: true,
        data: toShopAxis(id, deactivatedVersion),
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
        message: "Error al desactivar el eje de planta",
        errors: [error],
      },
    };
  }
};

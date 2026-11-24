"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { ShopAxis } from "@/modules/shop-axis/types";

export const deleteShopAxis = async (id: number): Promise<ActionResponse<ShopAxis>> => {
  if (!(await hasPermissions({ "shop-axis": ["delete"] }))) forbidden();

  try {
    const incidentCount = await prisma.incident.count({
      where: { shopAxisId: id },
    });

    if (incidentCount > 0) {
      return {
        success: false,
        data: {
          message:
            "No se puede eliminar el eje de planta porque está referenciado por uno o más incidentes.",
          errors: [],
        },
      };
    }

    const shopAxis = await prisma.shopAxis.delete({
      where: { id },
    });

    revalidatePath("/config/ejes-de-planta");
    revalidatePath("/incidentes/nuevo");

    return { success: true, data: shopAxis };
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

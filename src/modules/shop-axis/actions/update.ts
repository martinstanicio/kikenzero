"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { type ShopAxis, type ShopAxisForm, shopAxisFormSchema } from "@/modules/shop-axis/types";

export const updateShopAxis = async (
  id: number,
  data: ShopAxisForm,
): Promise<ActionResponse<ShopAxis>> => {
  if (!(await hasPermissions({ "shop-axis": ["update"] }))) forbidden();

  try {
    const validated = shopAxisFormSchema.parse(data);

    const existing = await prisma.shopAxis.findFirst({
      where: {
        name: validated.name,
        id: { not: id },
      },
    });

    if (existing) {
      return {
        success: false,
        data: {
          message: `Ya existe otro eje de planta con el nombre "${validated.name}".`,
          errors: [],
        },
      };
    }

    const shopAxis = await prisma.shopAxis.update({
      where: { id },
      data: validated,
    });

    revalidatePath("/config/ejes-de-planta");
    revalidatePath("/incidentes/nuevo");

    return { success: true, data: shopAxis };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        data: {
          message: error.issues[0]?.message || "Error de validación",
          errors: error.issues,
        },
      };
    }

    return {
      success: false,
      data: {
        message: "Error al actualizar el eje de planta",
        errors: [error],
      },
    };
  }
};

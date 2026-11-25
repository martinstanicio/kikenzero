"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import { type ShopAxis, type ShopAxisForm, shopAxisFormSchema } from "@/modules/shop-axis/types";
import { toShopAxis } from "@/modules/shop-axis/util";

export const createShopAxis = async (data: ShopAxisForm): Promise<ActionResponse<ShopAxis>> => {
  if (!(await hasPermissions({ "shop-axis": ["create"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const validated = shopAxisFormSchema.parse(data);

    const result = await prisma.$transaction(async (tx): Promise<ActionResponse<ShopAxis>> => {
      const existingItems = await tx.shopAxis.findMany({
        include: {
          versions: {
            orderBy: LATEST_VERSION_ORDER_BY,
            take: 1,
          },
        },
      });

      const hasDuplicate = existingItems.some(
        (item) => item.versions[0]?.active && item.versions[0].name === validated.name,
      );

      if (hasDuplicate) {
        return {
          success: false,
          data: {
            message: `Ya existe el eje de planta con el nombre "${validated.name}".`,
            errors: [],
          },
        };
      }

      const entity = await tx.shopAxis.create({ data: {} });
      const version = await tx.shopAxisVersion.create({
        data: {
          shopAxisId: entity.id,
          ...validated,
          active: true,
          updatedAt: new Date(),
          updatedBy: Number(user.id),
        },
      });

      return {
        success: true,
        data: toShopAxis(entity.id, version),
      };
    });

    if (!result.success) return result;

    revalidatePath("/config/ejes-de-planta");
    revalidatePath("/incidentes/nuevo");

    return result;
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
        message: "Error al crear el eje de planta",
        errors: [error],
      },
    };
  }
};

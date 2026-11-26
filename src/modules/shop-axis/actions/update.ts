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
import { hasShopAxisChanges, toShopAxis } from "@/modules/shop-axis/util";

export const updateShopAxis = async (
  id: number,
  data: ShopAxisForm,
): Promise<ActionResponse<ShopAxis>> => {
  if (!(await hasPermissions({ "shop-axis": ["update"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const validated = shopAxisFormSchema.parse(data);
    let hasChanges = false;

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
            message: "No se puede modificar el eje de planta si se encuentra desactivado",
            errors: [],
          },
        };
      }

      if (!hasShopAxisChanges(latestVersion, validated)) {
        return {
          success: true,
          data: toShopAxis(id, latestVersion),
        };
      }

      const otherItems = await tx.shopAxis.findMany({
        where: { id: { not: id } },
        include: {
          versions: {
            orderBy: LATEST_VERSION_ORDER_BY,
            take: 1,
          },
        },
      });

      const hasDuplicate = otherItems.some(
        (item) => item.versions[0]?.active && item.versions[0].name === validated.name,
      );

      if (hasDuplicate) {
        return {
          success: false,
          data: {
            message: `Ya existe otro registro con el nombre "${validated.name}".`,
            errors: [],
          },
        };
      }

      const nextVersion = await tx.shopAxisVersion.create({
        data: {
          shopAxisId: id,
          ...validated,
          active: true,
          updatedAt: new Date(),
          updatedBy: Number(user.id),
        },
      });

      hasChanges = true;

      return {
        success: true,
        data: toShopAxis(id, nextVersion),
      };
    });

    if (!result.success) return result;

    if (hasChanges) {
      revalidatePath("/config/ejes-de-planta");
      revalidatePath("/incidentes/nuevo");
      revalidatePath("/incidentes");
    }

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
        message: "Error al actualizar el eje de planta",
        errors: [error],
      },
    };
  }
};

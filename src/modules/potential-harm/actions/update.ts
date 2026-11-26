"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import {
  type PotentialHarm,
  type PotentialHarmForm,
  potentialHarmFormSchema,
} from "@/modules/potential-harm/types";
import { hasPotentialHarmChanges, toPotentialHarm } from "@/modules/potential-harm/util";

export const updatePotentialHarm = async (
  id: number,
  data: PotentialHarmForm,
): Promise<ActionResponse<PotentialHarm>> => {
  if (!(await hasPermissions({ "potential-harm": ["update"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const validated = potentialHarmFormSchema.parse(data);
    let hasChanges = false;

    const result = await prisma.$transaction(async (tx): Promise<ActionResponse<PotentialHarm>> => {
      const latestVersion = await tx.potentialHarmVersion.findFirst({
        where: { potentialHarmId: id },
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
            message: "No se puede modificar el daño potencial si se encuentra desactivado",
            errors: [],
          },
        };
      }

      if (!hasPotentialHarmChanges(latestVersion, validated)) {
        return {
          success: true,
          data: toPotentialHarm(id, latestVersion),
        };
      }

      const otherItems = await tx.potentialHarm.findMany({
        where: { id: { not: id } },
        include: {
          versions: {
            orderBy: LATEST_VERSION_ORDER_BY,
            take: 1,
          },
        },
      });

      const hasDuplicate = otherItems.some(
        (item) =>
          item.versions[0]?.active && item.versions[0].description === validated.description,
      );

      if (hasDuplicate) {
        return {
          success: false,
          data: {
            message: `Ya existe otro registro con el descripción "${validated.description}".`,
            errors: [],
          },
        };
      }

      const nextVersion = await tx.potentialHarmVersion.create({
        data: {
          potentialHarmId: id,
          ...validated,
          active: true,
          updatedAt: new Date(),
          updatedBy: Number(user.id),
        },
      });

      hasChanges = true;

      return {
        success: true,
        data: toPotentialHarm(id, nextVersion),
      };
    });

    if (!result.success) return result;

    if (hasChanges) {
      revalidatePath("/config/danos-potenciales");
      revalidatePath("/observaciones-rapidas/nueva");
      revalidatePath("/observaciones-rapidas");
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
        message: "Error al actualizar el daño potencial",
        errors: [error],
      },
    };
  }
};

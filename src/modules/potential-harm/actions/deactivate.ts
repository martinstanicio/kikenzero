"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { PotentialHarm } from "@/modules/potential-harm/types";
import { toPotentialHarm } from "@/modules/potential-harm/util";

export const deactivatePotentialHarm = async (
  id: number,
): Promise<ActionResponse<PotentialHarm>> => {
  if (!(await hasPermissions({ "potential-harm": ["deactivate"] }))) forbidden();

  try {
    const user = await getCurrentUser();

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
            message: "El registro ya se encuentra desactivado",
            errors: [],
          },
        };
      }

      const deactivatedVersion = await tx.potentialHarmVersion.create({
        data: {
          potentialHarmId: id,
          description: latestVersion.description,
          active: false,
          updatedAt: new Date(),
          updatedBy: Number(user.id),
        },
      });

      return {
        success: true,
        data: toPotentialHarm(id, deactivatedVersion),
      };
    });

    if (!result.success) return result;

    revalidatePath("/config/danos-potenciales");
    revalidatePath("/observaciones-rapidas/nueva");

    return result;
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al desactivar el daño potencial",
        errors: [error],
      },
    };
  }
};

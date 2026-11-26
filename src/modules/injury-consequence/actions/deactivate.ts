"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { InjuryConsequence } from "@/modules/injury-consequence/types";
import { toInjuryConsequence } from "@/modules/injury-consequence/util";

export const deactivateInjuryConsequence = async (
  id: number,
): Promise<ActionResponse<InjuryConsequence>> => {
  if (!(await hasPermissions({ "injury-consequence": ["deactivate"] }))) forbidden();

  try {
    const user = await getCurrentUser();

    const result = await prisma.$transaction(
      async (tx): Promise<ActionResponse<InjuryConsequence>> => {
        const latestVersion = await tx.injuryConsequenceVersion.findFirst({
          where: { injuryConsequenceId: id },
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
              message: "El registro ya se encuentra desactivada",
              errors: [],
            },
          };
        }

        const deactivatedVersion = await tx.injuryConsequenceVersion.create({
          data: {
            injuryConsequenceId: id,
            description: latestVersion.description,
            active: false,
            updatedAt: new Date(),
            updatedBy: Number(user.id),
          },
        });

        return {
          success: true,
          data: toInjuryConsequence(id, deactivatedVersion),
        };
      },
    );

    if (!result.success) return result;

    revalidatePath("/config/consecuencias-de-lesion");

    return result;
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al desactivar la consecuencia de lesión",
        errors: [error],
      },
    };
  }
};

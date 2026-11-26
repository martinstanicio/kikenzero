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

export const reactivateInjuryConsequence = async (
  id: number,
): Promise<ActionResponse<InjuryConsequence>> => {
  if (!(await hasPermissions({ "injury-consequence": ["reactivate"] }))) forbidden();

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

        if (latestVersion.active) {
          return {
            success: false,
            data: {
              message: "El registro ya se encuentra activa",
              errors: [],
            },
          };
        }

        const otherItems = await tx.injuryConsequence.findMany({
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
            item.versions[0]?.active && item.versions[0].description === latestVersion.description,
        );

        if (hasDuplicate) {
          return {
            success: false,
            data: {
              message: `Ya existe otro registro activo con el descripción "${latestVersion.description}".`,
              errors: [],
            },
          };
        }

        const reactivatedVersion = await tx.injuryConsequenceVersion.create({
          data: {
            injuryConsequenceId: id,
            description: latestVersion.description,
            active: true,
            updatedAt: new Date(),
            updatedBy: Number(user.id),
          },
        });

        return {
          success: true,
          data: toInjuryConsequence(id, reactivatedVersion),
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
        message: "Error al reactivar la consecuencia de lesión",
        errors: [error],
      },
    };
  }
};

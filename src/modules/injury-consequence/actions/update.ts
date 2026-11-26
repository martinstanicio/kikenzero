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
  type InjuryConsequence,
  type InjuryConsequenceForm,
  injuryConsequenceFormSchema,
} from "@/modules/injury-consequence/types";
import {
  hasInjuryConsequenceChanges,
  toInjuryConsequence,
} from "@/modules/injury-consequence/util";

export const updateInjuryConsequence = async (
  id: number,
  data: InjuryConsequenceForm,
): Promise<ActionResponse<InjuryConsequence>> => {
  if (!(await hasPermissions({ "injury-consequence": ["update"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const validated = injuryConsequenceFormSchema.parse(data);
    let hasChanges = false;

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
              message:
                "No se puede modificar la consecuencia de lesión si se encuentra desactivado",
              errors: [],
            },
          };
        }

        if (!hasInjuryConsequenceChanges(latestVersion, validated)) {
          return {
            success: true,
            data: toInjuryConsequence(id, latestVersion),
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

        const nextVersion = await tx.injuryConsequenceVersion.create({
          data: {
            injuryConsequenceId: id,
            ...validated,
            active: true,
            updatedAt: new Date(),
            updatedBy: Number(user.id),
          },
        });

        hasChanges = true;

        return {
          success: true,
          data: toInjuryConsequence(id, nextVersion),
        };
      },
    );

    if (!result.success) return result;

    if (hasChanges) {
      revalidatePath("/config/consecuencias-de-lesion");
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
        message: "Error al actualizar la consecuencia de lesión",
        errors: [error],
      },
    };
  }
};

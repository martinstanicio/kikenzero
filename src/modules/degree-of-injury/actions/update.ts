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
  type DegreeOfInjury,
  type DegreeOfInjuryForm,
  degreeOfInjuryFormSchema,
} from "@/modules/degree-of-injury/types";
import { hasDegreeOfInjuryChanges, toDegreeOfInjury } from "@/modules/degree-of-injury/util";

export const updateDegreeOfInjury = async (
  id: number,
  data: DegreeOfInjuryForm,
): Promise<ActionResponse<DegreeOfInjury>> => {
  if (!(await hasPermissions({ "degree-of-injury": ["update"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const validated = degreeOfInjuryFormSchema.parse(data);
    let hasChanges = false;

    const result = await prisma.$transaction(
      async (tx): Promise<ActionResponse<DegreeOfInjury>> => {
        const latestVersion = await tx.degreeOfInjuryVersion.findFirst({
          where: { degreeOfInjuryId: id },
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
              message: "No se puede modificar el grado de lesión si se encuentra desactivado",
              errors: [],
            },
          };
        }

        if (!hasDegreeOfInjuryChanges(latestVersion, validated)) {
          return {
            success: true,
            data: toDegreeOfInjury(id, latestVersion),
          };
        }

        const otherItems = await tx.degreeOfInjury.findMany({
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

        const nextVersion = await tx.degreeOfInjuryVersion.create({
          data: {
            degreeOfInjuryId: id,
            ...validated,
            active: true,
            updatedAt: new Date(),
            updatedBy: Number(user.id),
          },
        });

        hasChanges = true;

        return {
          success: true,
          data: toDegreeOfInjury(id, nextVersion),
        };
      },
    );

    if (!result.success) return result;

    if (hasChanges) {
      revalidatePath("/config/grados-de-lesion");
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
        message: "Error al actualizar el grado de lesión",
        errors: [error],
      },
    };
  }
};

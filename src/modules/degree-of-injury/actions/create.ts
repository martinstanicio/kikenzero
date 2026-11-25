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
import { toDegreeOfInjury } from "@/modules/degree-of-injury/util";

export const createDegreeOfInjury = async (
  data: DegreeOfInjuryForm,
): Promise<ActionResponse<DegreeOfInjury>> => {
  if (!(await hasPermissions({ "degree-of-injury": ["create"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const validated = degreeOfInjuryFormSchema.parse(data);

    const result = await prisma.$transaction(
      async (tx): Promise<ActionResponse<DegreeOfInjury>> => {
        const existingItems = await tx.degreeOfInjury.findMany({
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
              message: `Ya existe el grado de lesión con el nombre "${validated.name}".`,
              errors: [],
            },
          };
        }

        const entity = await tx.degreeOfInjury.create({ data: {} });
        const version = await tx.degreeOfInjuryVersion.create({
          data: {
            degreeOfInjuryId: entity.id,
            ...validated,
            active: true,
            updatedAt: new Date(),
            updatedBy: Number(user.id),
          },
        });

        return {
          success: true,
          data: toDegreeOfInjury(entity.id, version),
        };
      },
    );

    if (!result.success) return result;

    revalidatePath("/config/grados-de-lesion");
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
        message: "Error al crear el grado de lesión",
        errors: [error],
      },
    };
  }
};

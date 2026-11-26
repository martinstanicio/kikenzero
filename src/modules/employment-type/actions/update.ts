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
  type EmploymentType,
  type EmploymentTypeForm,
  employmentTypeFormSchema,
} from "@/modules/employment-type/types";
import { hasEmploymentTypeChanges, toEmploymentType } from "@/modules/employment-type/util";

export const updateEmploymentType = async (
  id: number,
  data: EmploymentTypeForm,
): Promise<ActionResponse<EmploymentType>> => {
  if (!(await hasPermissions({ "employment-type": ["update"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const validated = employmentTypeFormSchema.parse(data);
    let hasChanges = false;

    const result = await prisma.$transaction(
      async (tx): Promise<ActionResponse<EmploymentType>> => {
        const latestVersion = await tx.employmentTypeVersion.findFirst({
          where: { employmentTypeId: id },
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
              message: "No se puede modificar el tipo de empleo si se encuentra desactivado",
              errors: [],
            },
          };
        }

        if (!hasEmploymentTypeChanges(latestVersion, validated)) {
          return {
            success: true,
            data: toEmploymentType(id, latestVersion),
          };
        }

        const otherItems = await tx.employmentType.findMany({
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

        const nextVersion = await tx.employmentTypeVersion.create({
          data: {
            employmentTypeId: id,
            ...validated,
            active: true,
            updatedAt: new Date(),
            updatedBy: Number(user.id),
          },
        });

        hasChanges = true;

        return {
          success: true,
          data: toEmploymentType(id, nextVersion),
        };
      },
    );

    if (!result.success) return result;

    if (hasChanges) {
      revalidatePath("/config/tipos-de-empleo");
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
        message: "Error al actualizar el tipo de empleo",
        errors: [error],
      },
    };
  }
};

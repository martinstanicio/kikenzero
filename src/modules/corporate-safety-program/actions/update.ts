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
  type CorporateSafetyProgram,
  type CorporateSafetyProgramForm,
  corporateSafetyProgramFormSchema,
} from "@/modules/corporate-safety-program/types";
import {
  hasCorporateSafetyProgramChanges,
  toCorporateSafetyProgram,
} from "@/modules/corporate-safety-program/util";

export const updateCorporateSafetyProgram = async (
  id: number,
  data: CorporateSafetyProgramForm,
): Promise<ActionResponse<CorporateSafetyProgram>> => {
  if (!(await hasPermissions({ "corporate-safety-program": ["update"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const validated = corporateSafetyProgramFormSchema.parse(data);
    let hasChanges = false;

    const result = await prisma.$transaction(
      async (tx): Promise<ActionResponse<CorporateSafetyProgram>> => {
        const latestVersion = await tx.corporateSafetyProgramVersion.findFirst({
          where: { corporateSafetyProgramId: id },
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
                "No se puede modificar el programa corporativo de seguridad si se encuentra desactivado",
              errors: [],
            },
          };
        }

        if (!hasCorporateSafetyProgramChanges(latestVersion, validated)) {
          return {
            success: true,
            data: toCorporateSafetyProgram(id, latestVersion),
          };
        }

        const otherItems = await tx.corporateSafetyProgram.findMany({
          where: { id: { not: id } },
          include: {
            versions: {
              orderBy: LATEST_VERSION_ORDER_BY,
              take: 1,
            },
          },
        });

        const hasDuplicate = otherItems.some(
          (item) => item.versions[0]?.active && item.versions[0].code === validated.code,
        );

        if (hasDuplicate) {
          return {
            success: false,
            data: {
              message: `Ya existe otro registro con el código "${validated.code}".`,
              errors: [],
            },
          };
        }

        const nextVersion = await tx.corporateSafetyProgramVersion.create({
          data: {
            corporateSafetyProgramId: id,
            ...validated,
            active: true,
            updatedAt: new Date(),
            updatedBy: Number(user.id),
          },
        });

        hasChanges = true;

        return {
          success: true,
          data: toCorporateSafetyProgram(id, nextVersion),
        };
      },
    );

    if (!result.success) return result;

    if (hasChanges) {
      revalidatePath("/config/programas-corporativos-de-seguridad");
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
        message: "Error al actualizar el programa corporativo de seguridad",
        errors: [error],
      },
    };
  }
};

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
import { toCorporateSafetyProgram } from "@/modules/corporate-safety-program/util";

export const createCorporateSafetyProgram = async (
  data: CorporateSafetyProgramForm,
): Promise<ActionResponse<CorporateSafetyProgram>> => {
  if (!(await hasPermissions({ "corporate-safety-program": ["create"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const validated = corporateSafetyProgramFormSchema.parse(data);

    const result = await prisma.$transaction(
      async (tx): Promise<ActionResponse<CorporateSafetyProgram>> => {
        const existingItems = await tx.corporateSafetyProgram.findMany({
          include: {
            versions: {
              orderBy: LATEST_VERSION_ORDER_BY,
              take: 1,
            },
          },
        });

        const hasDuplicate = existingItems.some(
          (item) => item.versions[0]?.active && item.versions[0].code === validated.code,
        );

        if (hasDuplicate) {
          return {
            success: false,
            data: {
              message: `Ya existe el programa corporativo de seguridad con el código "${validated.code}".`,
              errors: [],
            },
          };
        }

        const entity = await tx.corporateSafetyProgram.create({ data: {} });
        const version = await tx.corporateSafetyProgramVersion.create({
          data: {
            corporateSafetyProgramId: entity.id,
            ...validated,
            active: true,
            updatedAt: new Date(),
            updatedBy: Number(user.id),
          },
        });

        return {
          success: true,
          data: toCorporateSafetyProgram(entity.id, version),
        };
      },
    );

    if (!result.success) return result;

    revalidatePath("/config/programas-corporativos-de-seguridad");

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
        message: "Error al crear el programa corporativo de seguridad",
        errors: [error],
      },
    };
  }
};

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
import { toPotentialHarm } from "@/modules/potential-harm/util";

export const createPotentialHarm = async (
  data: PotentialHarmForm,
): Promise<ActionResponse<PotentialHarm>> => {
  if (!(await hasPermissions({ "potential-harm": ["create"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const validated = potentialHarmFormSchema.parse(data);

    const result = await prisma.$transaction(async (tx): Promise<ActionResponse<PotentialHarm>> => {
      const existingItems = await tx.potentialHarm.findMany({
        include: {
          versions: {
            orderBy: LATEST_VERSION_ORDER_BY,
            take: 1,
          },
        },
      });

      const hasDuplicate = existingItems.some(
        (item) =>
          item.versions[0]?.active && item.versions[0].description === validated.description,
      );

      if (hasDuplicate) {
        return {
          success: false,
          data: {
            message: `Ya existe el daño potencial con el descripción "${validated.description}".`,
            errors: [],
          },
        };
      }

      const entity = await tx.potentialHarm.create({ data: {} });
      const version = await tx.potentialHarmVersion.create({
        data: {
          potentialHarmId: entity.id,
          ...validated,
          active: true,
          updatedAt: new Date(),
          updatedBy: Number(user.id),
        },
      });

      return {
        success: true,
        data: toPotentialHarm(entity.id, version),
      };
    });

    if (!result.success) return result;

    revalidatePath("/config/danos-potenciales");
    revalidatePath("/observaciones-rapidas/nueva");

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
        message: "Error al crear el daño potencial",
        errors: [error],
      },
    };
  }
};

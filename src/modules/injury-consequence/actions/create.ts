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
import { toInjuryConsequence } from "@/modules/injury-consequence/util";

export const createInjuryConsequence = async (
  data: InjuryConsequenceForm,
): Promise<ActionResponse<InjuryConsequence>> => {
  if (!(await hasPermissions({ "injury-consequence": ["create"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const validated = injuryConsequenceFormSchema.parse(data);

    const result = await prisma.$transaction(
      async (tx): Promise<ActionResponse<InjuryConsequence>> => {
        const existingItems = await tx.injuryConsequence.findMany({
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
              message: `Ya existe la consecuencia de lesión con el descripción "${validated.description}".`,
              errors: [],
            },
          };
        }

        const entity = await tx.injuryConsequence.create({ data: {} });
        const version = await tx.injuryConsequenceVersion.create({
          data: {
            injuryConsequenceId: entity.id,
            ...validated,
            active: true,
            updatedAt: new Date(),
            updatedBy: Number(user.id),
          },
        });

        return {
          success: true,
          data: toInjuryConsequence(entity.id, version),
        };
      },
    );

    if (!result.success) return result;

    revalidatePath("/config/consecuencias-de-lesion");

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
        message: "Error al crear la consecuencia de lesión",
        errors: [error],
      },
    };
  }
};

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
  type WorkFrequency,
  type WorkFrequencyForm,
  workFrequencyFormSchema,
} from "@/modules/work-frequency/types";
import { toWorkFrequency } from "@/modules/work-frequency/util";

export const createWorkFrequency = async (
  data: WorkFrequencyForm,
): Promise<ActionResponse<WorkFrequency>> => {
  if (!(await hasPermissions({ "work-frequency": ["create"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const validated = workFrequencyFormSchema.parse(data);

    const result = await prisma.$transaction(async (tx): Promise<ActionResponse<WorkFrequency>> => {
      const existingItems = await tx.workFrequency.findMany({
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
            message: `Ya existe la frecuencia de trabajo con el nombre "${validated.name}".`,
            errors: [],
          },
        };
      }

      const entity = await tx.workFrequency.create({ data: {} });
      const version = await tx.workFrequencyVersion.create({
        data: {
          workFrequencyId: entity.id,
          ...validated,
          active: true,
          updatedAt: new Date(),
          updatedBy: Number(user.id),
        },
      });

      return {
        success: true,
        data: toWorkFrequency(entity.id, version),
      };
    });

    if (!result.success) return result;

    revalidatePath("/config/frecuencias-de-trabajo");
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
        message: "Error al crear la frecuencia de trabajo",
        errors: [error],
      },
    };
  }
};

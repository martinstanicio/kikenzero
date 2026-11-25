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
  type WorkClassification,
  type WorkClassificationForm,
  workClassificationFormSchema,
} from "@/modules/work-classification/types";
import { toWorkClassification } from "@/modules/work-classification/util";

export const createWorkClassification = async (
  data: WorkClassificationForm,
): Promise<ActionResponse<WorkClassification>> => {
  if (!(await hasPermissions({ "work-classification": ["create"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const validated = workClassificationFormSchema.parse(data);

    const result = await prisma.$transaction(
      async (tx): Promise<ActionResponse<WorkClassification>> => {
        const existingItems = await tx.workClassification.findMany({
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
              message: `Ya existe la clasificación de trabajo con el nombre "${validated.name}".`,
              errors: [],
            },
          };
        }

        const entity = await tx.workClassification.create({ data: {} });
        const version = await tx.workClassificationVersion.create({
          data: {
            workClassificationId: entity.id,
            ...validated,
            active: true,
            updatedAt: new Date(),
            updatedBy: Number(user.id),
          },
        });

        return {
          success: true,
          data: toWorkClassification(entity.id, version),
        };
      },
    );

    if (!result.success) return result;

    revalidatePath("/config/clasificaciones-de-trabajo");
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
        message: "Error al crear la clasificación de trabajo",
        errors: [error],
      },
    };
  }
};

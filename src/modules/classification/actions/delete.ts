"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { Classification } from "@/modules/classification/types";
import { toClassification } from "@/modules/classification/util";

export const deleteClassification = async (id: number): Promise<ActionResponse<Classification>> => {
  if (!(await hasPermissions({ classification: ["delete"] }))) forbidden();

  try {
    const user = await getCurrentUser();

    const result = await prisma.$transaction(
      async (tx): Promise<ActionResponse<Classification>> => {
        const latestVersion = await tx.classificationVersion.findFirst({
          where: { classificationId: id },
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
              message: "El registro ya se encuentra eliminado",
              errors: [],
            },
          };
        }

        const deletedVersion = await tx.classificationVersion.create({
          data: {
            classificationId: id,
            name: latestVersion.name,
            active: false,
            updatedAt: new Date(),
            updatedBy: Number(user.id),
          },
        });

        return {
          success: true,
          data: toClassification(id, deletedVersion),
        };
      },
    );

    if (!result.success) return result;

    revalidatePath("/config/clasificaciones");
    revalidatePath("/incidentes/nuevo");

    return result;
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar la clasificación",
        errors: [error],
      },
    };
  }
};

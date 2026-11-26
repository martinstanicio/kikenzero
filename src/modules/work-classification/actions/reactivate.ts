"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { WorkClassification } from "@/modules/work-classification/types";
import { toWorkClassification } from "@/modules/work-classification/util";

export const reactivateWorkClassification = async (
  id: number,
): Promise<ActionResponse<WorkClassification>> => {
  if (!(await hasPermissions({ "work-classification": ["reactivate"] }))) forbidden();

  try {
    const user = await getCurrentUser();

    const result = await prisma.$transaction(
      async (tx): Promise<ActionResponse<WorkClassification>> => {
        const latestVersion = await tx.workClassificationVersion.findFirst({
          where: { workClassificationId: id },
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

        if (latestVersion.active) {
          return {
            success: false,
            data: {
              message: "El registro ya se encuentra activa",
              errors: [],
            },
          };
        }

        const otherItems = await tx.workClassification.findMany({
          where: { id: { not: id } },
          include: {
            versions: {
              orderBy: LATEST_VERSION_ORDER_BY,
              take: 1,
            },
          },
        });

        const hasDuplicate = otherItems.some(
          (item) => item.versions[0]?.active && item.versions[0].name === latestVersion.name,
        );

        if (hasDuplicate) {
          return {
            success: false,
            data: {
              message: `Ya existe otro registro activo con el nombre "${latestVersion.name}".`,
              errors: [],
            },
          };
        }

        const reactivatedVersion = await tx.workClassificationVersion.create({
          data: {
            workClassificationId: id,
            name: latestVersion.name,
            active: true,
            updatedAt: new Date(),
            updatedBy: Number(user.id),
          },
        });

        return {
          success: true,
          data: toWorkClassification(id, reactivatedVersion),
        };
      },
    );

    if (!result.success) return result;

    revalidatePath("/config/clasificaciones-de-trabajo");
    revalidatePath("/incidentes/nuevo");

    return result;
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al reactivar la clasificación de trabajo",
        errors: [error],
      },
    };
  }
};

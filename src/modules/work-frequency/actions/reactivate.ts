"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { WorkFrequency } from "@/modules/work-frequency/types";
import { toWorkFrequency } from "@/modules/work-frequency/util";

export const reactivateWorkFrequency = async (
  id: number,
): Promise<ActionResponse<WorkFrequency>> => {
  if (!(await hasPermissions({ "work-frequency": ["reactivate"] }))) forbidden();

  try {
    const user = await getCurrentUser();

    const result = await prisma.$transaction(async (tx): Promise<ActionResponse<WorkFrequency>> => {
      const latestVersion = await tx.workFrequencyVersion.findFirst({
        where: { workFrequencyId: id },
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

      const otherItems = await tx.workFrequency.findMany({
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

      const reactivatedVersion = await tx.workFrequencyVersion.create({
        data: {
          workFrequencyId: id,
          name: latestVersion.name,
          active: true,
          updatedAt: new Date(),
          updatedBy: Number(user.id),
        },
      });

      return {
        success: true,
        data: toWorkFrequency(id, reactivatedVersion),
      };
    });

    if (!result.success) return result;

    revalidatePath("/config/frecuencias-de-trabajo");
    revalidatePath("/incidentes/nuevo");

    return result;
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al reactivar la frecuencia de trabajo",
        errors: [error],
      },
    };
  }
};

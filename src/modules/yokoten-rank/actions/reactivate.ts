"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { YokotenRank } from "@/modules/yokoten-rank/types";
import { toYokotenRank } from "@/modules/yokoten-rank/util";

export const reactivateYokotenRank = async (id: number): Promise<ActionResponse<YokotenRank>> => {
  if (!(await hasPermissions({ "yokoten-rank": ["reactivate"] }))) forbidden();

  try {
    const user = await getCurrentUser();

    const result = await prisma.$transaction(async (tx): Promise<ActionResponse<YokotenRank>> => {
      const latestVersion = await tx.yokotenRankVersion.findFirst({
        where: { yokotenRankId: id },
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
            message: "El registro ya se encuentra activo",
            errors: [],
          },
        };
      }

      const otherItems = await tx.yokotenRank.findMany({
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

      const reactivatedVersion = await tx.yokotenRankVersion.create({
        data: {
          yokotenRankId: id,
          name: latestVersion.name,
          active: true,
          updatedAt: new Date(),
          updatedBy: Number(user.id),
        },
      });

      return {
        success: true,
        data: toYokotenRank(id, reactivatedVersion),
      };
    });

    if (!result.success) return result;

    revalidatePath("/config/rangos-de-yokoten");
    revalidatePath("/incidentes/nuevo");

    return result;
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al reactivar el rango de Yokoten",
        errors: [error],
      },
    };
  }
};

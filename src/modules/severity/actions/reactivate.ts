"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { Severity } from "@/modules/severity/types";
import { toSeverity } from "@/modules/severity/util";

export const reactivateSeverity = async (id: number): Promise<ActionResponse<Severity>> => {
  if (!(await hasPermissions({ severity: ["reactivate"] }))) forbidden();

  try {
    const user = await getCurrentUser();

    const result = await prisma.$transaction(async (tx): Promise<ActionResponse<Severity>> => {
      const latestVersion = await tx.severityVersion.findFirst({
        where: { severityId: id },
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

      const otherItems = await tx.severity.findMany({
        where: { id: { not: id } },
        include: {
          versions: {
            orderBy: LATEST_VERSION_ORDER_BY,
            take: 1,
          },
        },
      });

      const hasDuplicate = otherItems.some(
        (item) => item.versions[0]?.active && item.versions[0].code === latestVersion.code,
      );

      if (hasDuplicate) {
        return {
          success: false,
          data: {
            message: `Ya existe otra severidad activa con el código "${latestVersion.code}".`,
            errors: [],
          },
        };
      }

      const reactivatedVersion = await tx.severityVersion.create({
        data: {
          severityId: id,
          code: latestVersion.code,
          name: latestVersion.name,
          color: latestVersion.color,
          active: true,
          updatedAt: new Date(),
          updatedBy: Number(user.id),
        },
      });

      return {
        success: true,
        data: toSeverity(id, reactivatedVersion),
      };
    });

    if (!result.success) return result;

    revalidatePath("/config/severidad");
    revalidatePath("/incidentes/nuevo");
    revalidatePath("/incidentes");
    revalidatePath("/");

    return result;
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al reactivar la severidad",
        errors: [error],
      },
    };
  }
};

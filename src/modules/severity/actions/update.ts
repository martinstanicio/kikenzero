"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import { type Severity, type SeverityForm, severityFormSchema } from "@/modules/severity/types";
import { hasSeverityChanges, toSeverity } from "@/modules/severity/util";

export const updateSeverity = async (
  id: number,
  data: SeverityForm,
): Promise<ActionResponse<Severity>> => {
  if (!(await hasPermissions({ severity: ["update"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const validated = severityFormSchema.parse(data);
    let hasChanges = false;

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

      if (!latestVersion.active) {
        return {
          success: false,
          data: {
            message: "No se puede modificar la severidad si se encuentra desactivada",
            errors: [],
          },
        };
      }

      if (!hasSeverityChanges(latestVersion, validated)) {
        return {
          success: true,
          data: toSeverity(id, latestVersion),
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
        (item) => item.versions[0]?.active && item.versions[0].code === validated.code,
      );

      if (hasDuplicate) {
        return {
          success: false,
          data: {
            message: `Ya existe otra severidad con el código "${validated.code}".`,
            errors: [],
          },
        };
      }

      const nextVersion = await tx.severityVersion.create({
        data: {
          severityId: id,
          ...validated,
          active: true,
          updatedAt: new Date(),
          updatedBy: Number(user.id),
        },
      });

      hasChanges = true;

      return {
        success: true,
        data: toSeverity(id, nextVersion),
      };
    });

    if (!result.success) return result;

    if (hasChanges) {
      revalidatePath("/config/severidad");
      revalidatePath("/incidentes/nuevo");
      revalidatePath("/incidentes");
      revalidatePath("/");
    }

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
        message: "Error al actualizar la severidad",
        errors: [error],
      },
    };
  }
};

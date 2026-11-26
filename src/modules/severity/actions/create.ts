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
import { toSeverity } from "@/modules/severity/util";

export const createSeverity = async (data: SeverityForm): Promise<ActionResponse<Severity>> => {
  if (!(await hasPermissions({ severity: ["create"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const validated = severityFormSchema.parse(data);

    const result = await prisma.$transaction(async (tx): Promise<ActionResponse<Severity>> => {
      const existingItems = await tx.severity.findMany({
        include: {
          versions: {
            orderBy: LATEST_VERSION_ORDER_BY,
            take: 1,
          },
        },
      });

      const hasDuplicate = existingItems.some(
        (item) => item.versions[0]?.active && item.versions[0].code === validated.code,
      );

      if (hasDuplicate) {
        return {
          success: false,
          data: {
            message: `Ya existe una severidad con el código "${validated.code}".`,
            errors: [],
          },
        };
      }

      const entity = await tx.severity.create({ data: {} });
      const version = await tx.severityVersion.create({
        data: {
          severityId: entity.id,
          ...validated,
          active: true,
          updatedAt: new Date(),
          updatedBy: Number(user.id),
        },
      });

      return {
        success: true,
        data: toSeverity(entity.id, version),
      };
    });

    if (!result.success) return result;

    revalidatePath("/config/severidad");
    revalidatePath("/incidentes/nuevo");
    revalidatePath("/incidentes");
    revalidatePath("/");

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
        message: "Error al crear la severidad",
        errors: [error],
      },
    };
  }
};

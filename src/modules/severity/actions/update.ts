"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { type Severity, type SeverityForm, severityFormSchema } from "@/modules/severity/types";

export const updateSeverity = async (
  id: number,
  data: SeverityForm,
): Promise<ActionResponse<Severity>> => {
  if (!(await hasPermissions({ severity: ["update"] }))) forbidden();

  try {
    const validated = severityFormSchema.parse(data);

    const existingCode = await prisma.severity.findFirst({
      where: {
        code: validated.code,
        id: { not: id },
      },
    });

    if (existingCode) {
      return {
        success: false,
        data: {
          message: `Ya existe otra severidad con el código "${validated.code}".`,
          errors: [],
        },
      };
    }

    const severity = await prisma.severity.update({
      where: { id },
      data: validated,
    });

    revalidatePath("/config/severidad");
    revalidatePath("/incidentes/nuevo");
    revalidatePath("/");

    return { success: true, data: severity };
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

export const toggleSeverityActive = async (
  id: number,
  isActive: boolean,
): Promise<ActionResponse<Severity>> => {
  if (!(await hasPermissions({ severity: ["update"] }))) forbidden();

  try {
    const severity = await prisma.severity.update({
      where: { id },
      data: { isActive },
    });

    revalidatePath("/config/severidad");
    revalidatePath("/incidentes/nuevo");
    revalidatePath("/");

    return { success: true, data: severity };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al modificar el estado de la severidad",
        errors: [error],
      },
    };
  }
};

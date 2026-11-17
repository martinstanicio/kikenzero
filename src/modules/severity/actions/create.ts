"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { type Severity, type SeverityForm, severityFormSchema } from "@/modules/severity/types";

export const createSeverity = async (data: SeverityForm): Promise<ActionResponse<Severity>> => {
  if (!(await hasPermissions({ severity: ["create"] }))) forbidden();

  try {
    const validated = severityFormSchema.parse(data);

    const existingCode = await prisma.severity.findUnique({
      where: { code: validated.code },
    });

    if (existingCode) {
      return {
        success: false,
        data: {
          message: `Ya existe una severidad con el código "${validated.code}".`,
          errors: [],
        },
      };
    }

    const severity = await prisma.severity.create({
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
        message: "Error al crear la severidad",
        errors: [error],
      },
    };
  }
};

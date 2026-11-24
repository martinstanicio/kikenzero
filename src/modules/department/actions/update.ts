"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import {
  type Department,
  type DepartmentForm,
  departmentFormSchema,
} from "@/modules/department/types";

export const updateDepartment = async (
  id: number,
  data: DepartmentForm,
): Promise<ActionResponse<Department>> => {
  if (!(await hasPermissions({ department: ["update"] }))) forbidden();

  try {
    const validated = departmentFormSchema.parse(data);

    const existingCode = await prisma.department.findFirst({
      where: {
        code: validated.code,
        id: { not: id },
      },
    });

    if (existingCode) {
      return {
        success: false,
        data: {
          message: `Ya existe otro departamento con el código "${validated.code}".`,
          errors: [],
        },
      };
    }

    const department = await prisma.department.update({
      where: { id },
      data: validated,
    });

    revalidatePath("/config/departamentos");
    revalidatePath("/incidentes/nuevo");
    revalidatePath("/observaciones-rapidas/nueva");

    return { success: true, data: department };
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
        message: "Error al actualizar el departamento",
        errors: [error],
      },
    };
  }
};

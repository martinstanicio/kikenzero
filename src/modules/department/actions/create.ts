"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import {
  type Department,
  type DepartmentForm,
  departmentFormSchema,
} from "@/modules/department/types";
import { toDepartment } from "@/modules/department/util";

export const createDepartment = async (
  data: DepartmentForm,
): Promise<ActionResponse<Department>> => {
  if (!(await hasPermissions({ department: ["create"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const validated = departmentFormSchema.parse(data);

    const result = await prisma.$transaction(async (tx): Promise<ActionResponse<Department>> => {
      const existingItems = await tx.department.findMany({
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
            message: `Ya existe el departamento con el código "${validated.code}".`,
            errors: [],
          },
        };
      }

      const entity = await tx.department.create({ data: {} });
      const version = await tx.departmentVersion.create({
        data: {
          departmentId: entity.id,
          ...validated,
          active: true,
          updatedAt: new Date(),
          updatedBy: Number(user.id),
        },
      });

      return {
        success: true,
        data: toDepartment(entity.id, version),
      };
    });

    if (!result.success) return result;

    revalidatePath("/config/departamentos");
    revalidatePath("/incidentes/nuevo");
    revalidatePath("/observaciones-rapidas/nueva");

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
        message: "Error al crear el departamento",
        errors: [error],
      },
    };
  }
};

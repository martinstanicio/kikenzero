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
import { hasDepartmentChanges, toDepartment } from "@/modules/department/util";

export const updateDepartment = async (
  id: number,
  data: DepartmentForm,
): Promise<ActionResponse<Department>> => {
  if (!(await hasPermissions({ department: ["update"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const validated = departmentFormSchema.parse(data);
    let hasChanges = false;

    const result = await prisma.$transaction(async (tx): Promise<ActionResponse<Department>> => {
      const latestVersion = await tx.departmentVersion.findFirst({
        where: { departmentId: id },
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
            message: "No se puede modificar el departamento si se encuentra desactivado",
            errors: [],
          },
        };
      }

      if (!hasDepartmentChanges(latestVersion, validated)) {
        return {
          success: true,
          data: toDepartment(id, latestVersion),
        };
      }

      const otherItems = await tx.department.findMany({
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
            message: `Ya existe otro registro con el código "${validated.code}".`,
            errors: [],
          },
        };
      }

      const nextVersion = await tx.departmentVersion.create({
        data: {
          departmentId: id,
          ...validated,
          active: true,
          updatedAt: new Date(),
          updatedBy: Number(user.id),
        },
      });

      hasChanges = true;

      return {
        success: true,
        data: toDepartment(id, nextVersion),
      };
    });

    if (!result.success) return result;

    if (hasChanges) {
      revalidatePath("/config/departamentos");
      revalidatePath("/incidentes/nuevo");
      revalidatePath("/observaciones-rapidas/nueva");
      revalidatePath("/incidentes");
      revalidatePath("/observaciones-rapidas");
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
        message: "Error al actualizar el departamento",
        errors: [error],
      },
    };
  }
};

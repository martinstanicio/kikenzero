"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { Department } from "@/modules/department/types";
import { toDepartment } from "@/modules/department/util";

export const reactivateDepartment = async (id: number): Promise<ActionResponse<Department>> => {
  if (!(await hasPermissions({ department: ["reactivate"] }))) forbidden();

  try {
    const user = await getCurrentUser();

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

      if (latestVersion.active) {
        return {
          success: false,
          data: {
            message: "El registro ya se encuentra activo",
            errors: [],
          },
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
        (item) => item.versions[0]?.active && item.versions[0].code === latestVersion.code,
      );

      if (hasDuplicate) {
        return {
          success: false,
          data: {
            message: `Ya existe otro registro activo con el código "${latestVersion.code}".`,
            errors: [],
          },
        };
      }

      const reactivatedVersion = await tx.departmentVersion.create({
        data: {
          departmentId: id,
          code: latestVersion.code,
          name: latestVersion.name,
          active: true,
          updatedAt: new Date(),
          updatedBy: Number(user.id),
        },
      });

      return {
        success: true,
        data: toDepartment(id, reactivatedVersion),
      };
    });

    if (!result.success) return result;

    revalidatePath("/config/departamentos");
    revalidatePath("/incidentes/nuevo");
    revalidatePath("/observaciones-rapidas/nueva");

    return result;
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al reactivar el departamento",
        errors: [error],
      },
    };
  }
};

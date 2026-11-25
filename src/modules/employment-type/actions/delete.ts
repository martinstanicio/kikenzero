"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { EmploymentType } from "@/modules/employment-type/types";
import { toEmploymentType } from "@/modules/employment-type/util";

export const deleteEmploymentType = async (id: number): Promise<ActionResponse<EmploymentType>> => {
  if (!(await hasPermissions({ "employment-type": ["delete"] }))) forbidden();

  try {
    const user = await getCurrentUser();

    const result = await prisma.$transaction(
      async (tx): Promise<ActionResponse<EmploymentType>> => {
        const latestVersion = await tx.employmentTypeVersion.findFirst({
          where: { employmentTypeId: id },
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
              message: "El registro ya se encuentra eliminado",
              errors: [],
            },
          };
        }

        const deletedVersion = await tx.employmentTypeVersion.create({
          data: {
            employmentTypeId: id,
            name: latestVersion.name,
            active: false,
            updatedAt: new Date(),
            updatedBy: Number(user.id),
          },
        });

        return {
          success: true,
          data: toEmploymentType(id, deletedVersion),
        };
      },
    );

    if (!result.success) return result;

    revalidatePath("/config/tipos-de-empleo");
    revalidatePath("/incidentes/nuevo");

    return result;
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar el tipo de empleo",
        errors: [error],
      },
    };
  }
};

"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { Department } from "@/modules/department/types";

export const deleteDepartment = async (id: number): Promise<ActionResponse<Department>> => {
  if (!(await hasPermissions({ department: ["delete"] }))) forbidden();

  try {
    const [incidentCount, quickObservationCount] = await Promise.all([
      prisma.incident.count({ where: { departmentId: id } }),
      prisma.quickObservation.count({ where: { departmentId: id } }),
    ]);

    if (incidentCount + quickObservationCount > 0) {
      return {
        success: false,
        data: {
          message:
            "No se puede eliminar el departamento porque está referenciado por incidentes u observaciones rápidas.",
          errors: [],
        },
      };
    }

    const department = await prisma.department.delete({
      where: { id },
    });

    revalidatePath("/config/departamentos");
    revalidatePath("/incidentes/nuevo");
    revalidatePath("/observaciones-rapidas/nueva");

    return { success: true, data: department };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar el departamento",
        errors: [error],
      },
    };
  }
};

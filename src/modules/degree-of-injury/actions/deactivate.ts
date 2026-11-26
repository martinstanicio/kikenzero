"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { DegreeOfInjury } from "@/modules/degree-of-injury/types";
import { toDegreeOfInjury } from "@/modules/degree-of-injury/util";

export const deactivateDegreeOfInjury = async (
  id: number,
): Promise<ActionResponse<DegreeOfInjury>> => {
  if (!(await hasPermissions({ "degree-of-injury": ["deactivate"] }))) forbidden();

  try {
    const user = await getCurrentUser();

    const result = await prisma.$transaction(
      async (tx): Promise<ActionResponse<DegreeOfInjury>> => {
        const latestVersion = await tx.degreeOfInjuryVersion.findFirst({
          where: { degreeOfInjuryId: id },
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
              message: "El registro ya se encuentra desactivado",
              errors: [],
            },
          };
        }

        const deactivatedVersion = await tx.degreeOfInjuryVersion.create({
          data: {
            degreeOfInjuryId: id,
            name: latestVersion.name,
            active: false,
            updatedAt: new Date(),
            updatedBy: Number(user.id),
          },
        });

        return {
          success: true,
          data: toDegreeOfInjury(id, deactivatedVersion),
        };
      },
    );

    if (!result.success) return result;

    revalidatePath("/config/grados-de-lesion");
    revalidatePath("/incidentes/nuevo");

    return result;
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al desactivar el grado de lesión",
        errors: [error],
      },
    };
  }
};

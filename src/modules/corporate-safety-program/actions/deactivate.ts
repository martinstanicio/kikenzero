"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { CorporateSafetyProgram } from "@/modules/corporate-safety-program/types";
import { toCorporateSafetyProgram } from "@/modules/corporate-safety-program/util";

export const deactivateCorporateSafetyProgram = async (
  id: number,
): Promise<ActionResponse<CorporateSafetyProgram>> => {
  if (!(await hasPermissions({ "corporate-safety-program": ["deactivate"] }))) forbidden();

  try {
    const user = await getCurrentUser();

    const result = await prisma.$transaction(
      async (tx): Promise<ActionResponse<CorporateSafetyProgram>> => {
        const latestVersion = await tx.corporateSafetyProgramVersion.findFirst({
          where: { corporateSafetyProgramId: id },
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

        const deactivatedVersion = await tx.corporateSafetyProgramVersion.create({
          data: {
            corporateSafetyProgramId: id,
            code: latestVersion.code,
            name: latestVersion.name,
            active: false,
            updatedAt: new Date(),
            updatedBy: Number(user.id),
          },
        });

        return {
          success: true,
          data: toCorporateSafetyProgram(id, deactivatedVersion),
        };
      },
    );

    if (!result.success) return result;

    revalidatePath("/config/programas-corporativos-de-seguridad");

    return result;
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al desactivar el programa corporativo de seguridad",
        errors: [error],
      },
    };
  }
};

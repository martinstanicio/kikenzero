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

export const reactivateCorporateSafetyProgram = async (
  id: number,
): Promise<ActionResponse<CorporateSafetyProgram>> => {
  if (!(await hasPermissions({ "corporate-safety-program": ["reactivate"] }))) forbidden();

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

        if (latestVersion.active) {
          return {
            success: false,
            data: {
              message: "El registro ya se encuentra activo",
              errors: [],
            },
          };
        }

        const otherItems = await tx.corporateSafetyProgram.findMany({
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

        const reactivatedVersion = await tx.corporateSafetyProgramVersion.create({
          data: {
            corporateSafetyProgramId: id,
            code: latestVersion.code,
            name: latestVersion.name,
            active: true,
            updatedAt: new Date(),
            updatedBy: Number(user.id),
          },
        });

        return {
          success: true,
          data: toCorporateSafetyProgram(id, reactivatedVersion),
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
        message: "Error al reactivar el programa corporativo de seguridad",
        errors: [error],
      },
    };
  }
};

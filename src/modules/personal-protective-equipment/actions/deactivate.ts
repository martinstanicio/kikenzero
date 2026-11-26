"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { PersonalProtectiveEquipment } from "@/modules/personal-protective-equipment/types";
import { toPersonalProtectiveEquipment } from "@/modules/personal-protective-equipment/util";

export const deactivatePersonalProtectiveEquipment = async (
  id: number,
): Promise<ActionResponse<PersonalProtectiveEquipment>> => {
  if (!(await hasPermissions({ "personal-protective-equipment": ["deactivate"] }))) forbidden();

  try {
    const user = await getCurrentUser();

    const result = await prisma.$transaction(
      async (tx): Promise<ActionResponse<PersonalProtectiveEquipment>> => {
        const latestVersion = await tx.personalProtectiveEquipmentVersion.findFirst({
          where: { personalProtectiveEquipmentId: id },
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

        const deactivatedVersion = await tx.personalProtectiveEquipmentVersion.create({
          data: {
            personalProtectiveEquipmentId: id,
            name: latestVersion.name,
            active: false,
            updatedAt: new Date(),
            updatedBy: Number(user.id),
          },
        });

        return {
          success: true,
          data: toPersonalProtectiveEquipment(id, deactivatedVersion),
        };
      },
    );

    if (!result.success) return result;

    revalidatePath("/config/elementos-de-proteccion-personal");

    return result;
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al desactivar el elemento de protección personal",
        errors: [error],
      },
    };
  }
};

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

export const reactivatePersonalProtectiveEquipment = async (
  id: number,
): Promise<ActionResponse<PersonalProtectiveEquipment>> => {
  if (!(await hasPermissions({ "personal-protective-equipment": ["reactivate"] }))) forbidden();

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

        if (latestVersion.active) {
          return {
            success: false,
            data: {
              message: "El registro ya se encuentra activo",
              errors: [],
            },
          };
        }

        const otherItems = await tx.personalProtectiveEquipment.findMany({
          where: { id: { not: id } },
          include: {
            versions: {
              orderBy: LATEST_VERSION_ORDER_BY,
              take: 1,
            },
          },
        });

        const hasDuplicate = otherItems.some(
          (item) => item.versions[0]?.active && item.versions[0].name === latestVersion.name,
        );

        if (hasDuplicate) {
          return {
            success: false,
            data: {
              message: `Ya existe otro registro activo con el nombre "${latestVersion.name}".`,
              errors: [],
            },
          };
        }

        const reactivatedVersion = await tx.personalProtectiveEquipmentVersion.create({
          data: {
            personalProtectiveEquipmentId: id,
            name: latestVersion.name,
            active: true,
            updatedAt: new Date(),
            updatedBy: Number(user.id),
          },
        });

        return {
          success: true,
          data: toPersonalProtectiveEquipment(id, reactivatedVersion),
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
        message: "Error al reactivar el elemento de protección personal",
        errors: [error],
      },
    };
  }
};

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
  type PersonalProtectiveEquipment,
  type PersonalProtectiveEquipmentForm,
  personalProtectiveEquipmentFormSchema,
} from "@/modules/personal-protective-equipment/types";
import {
  hasPersonalProtectiveEquipmentChanges,
  toPersonalProtectiveEquipment,
} from "@/modules/personal-protective-equipment/util";

export const updatePersonalProtectiveEquipment = async (
  id: number,
  data: PersonalProtectiveEquipmentForm,
): Promise<ActionResponse<PersonalProtectiveEquipment>> => {
  if (!(await hasPermissions({ "personal-protective-equipment": ["update"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const validated = personalProtectiveEquipmentFormSchema.parse(data);
    let hasChanges = false;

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
              message:
                "No se puede modificar el elemento de protección personal si se encuentra desactivado",
              errors: [],
            },
          };
        }

        if (!hasPersonalProtectiveEquipmentChanges(latestVersion, validated)) {
          return {
            success: true,
            data: toPersonalProtectiveEquipment(id, latestVersion),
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
          (item) => item.versions[0]?.active && item.versions[0].name === validated.name,
        );

        if (hasDuplicate) {
          return {
            success: false,
            data: {
              message: `Ya existe otro registro con el nombre "${validated.name}".`,
              errors: [],
            },
          };
        }

        const nextVersion = await tx.personalProtectiveEquipmentVersion.create({
          data: {
            personalProtectiveEquipmentId: id,
            ...validated,
            active: true,
            updatedAt: new Date(),
            updatedBy: Number(user.id),
          },
        });

        hasChanges = true;

        return {
          success: true,
          data: toPersonalProtectiveEquipment(id, nextVersion),
        };
      },
    );

    if (!result.success) return result;

    if (hasChanges) {
      revalidatePath("/config/elementos-de-proteccion-personal");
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
        message: "Error al actualizar el elemento de protección personal",
        errors: [error],
      },
    };
  }
};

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
import { toPersonalProtectiveEquipment } from "@/modules/personal-protective-equipment/util";

export const createPersonalProtectiveEquipment = async (
  data: PersonalProtectiveEquipmentForm,
): Promise<ActionResponse<PersonalProtectiveEquipment>> => {
  if (!(await hasPermissions({ "personal-protective-equipment": ["create"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const validated = personalProtectiveEquipmentFormSchema.parse(data);

    const result = await prisma.$transaction(
      async (tx): Promise<ActionResponse<PersonalProtectiveEquipment>> => {
        const existingItems = await tx.personalProtectiveEquipment.findMany({
          include: {
            versions: {
              orderBy: LATEST_VERSION_ORDER_BY,
              take: 1,
            },
          },
        });

        const hasDuplicate = existingItems.some(
          (item) => item.versions[0]?.active && item.versions[0].name === validated.name,
        );

        if (hasDuplicate) {
          return {
            success: false,
            data: {
              message: `Ya existe el elemento de protección personal con el nombre "${validated.name}".`,
              errors: [],
            },
          };
        }

        const entity = await tx.personalProtectiveEquipment.create({ data: {} });
        const version = await tx.personalProtectiveEquipmentVersion.create({
          data: {
            personalProtectiveEquipmentId: entity.id,
            ...validated,
            active: true,
            updatedAt: new Date(),
            updatedBy: Number(user.id),
          },
        });

        return {
          success: true,
          data: toPersonalProtectiveEquipment(entity.id, version),
        };
      },
    );

    if (!result.success) return result;

    revalidatePath("/config/elementos-de-proteccion-personal");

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
        message: "Error al crear el elemento de protección personal",
        errors: [error],
      },
    };
  }
};

"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import {
  type PersonalProtectiveEquipment,
  type PersonalProtectiveEquipmentForm,
  personalProtectiveEquipmentFormSchema,
} from "@/modules/personal-protective-equipment/types";

export const updatePersonalProtectiveEquipment = async (
  id: number,
  data: PersonalProtectiveEquipmentForm,
): Promise<ActionResponse<PersonalProtectiveEquipment>> => {
  if (!(await hasPermissions({ "personal-protective-equipment": ["update"] }))) forbidden();

  try {
    const validated = personalProtectiveEquipmentFormSchema.parse(data);

    const existing = await prisma.personalProtectiveEquipment.findFirst({
      where: {
        name: validated.name,
        id: { not: id },
      },
    });

    if (existing) {
      return {
        success: false,
        data: {
          message: `Ya existe otro elemento de protección personal con el nombre "${validated.name}".`,
          errors: [],
        },
      };
    }

    const item = await prisma.personalProtectiveEquipment.update({
      where: { id },
      data: validated,
    });

    revalidatePath("/config/elementos-de-proteccion-personal");

    return { success: true, data: item };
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

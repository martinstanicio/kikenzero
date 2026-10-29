"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";

import type { PersonalProtectiveEquipment } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";

import { personalProtectiveEquipmentForm, personalProtectiveEquipmentFormSchema } from "../types";

export async function updatePersonalProtectiveEquipment(
  id: number,
  data: personalProtectiveEquipmentForm,
): Promise<ActionResponse<PersonalProtectiveEquipment>> {
  try {
    const validated = personalProtectiveEquipmentFormSchema.parse(data);
    const item = await prisma.personalProtectiveEquipment.update({
      where: { id },
      data: {
        name: validated.name,
      },
    });
    updateTag("personal-protective-equipment");
    revalidatePath("/elementos-proteccion-personal");

    return { success: true, data: item };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        data: {
          message: error.issues[0]?.message || "Error de validación.",
          errors: error.issues,
        },
      };
    }

    return {
      success: false,
      data: {
        message: "Error al actualizar el elemento de protección personal.",
        errors: [error],
      },
    };
  }
}

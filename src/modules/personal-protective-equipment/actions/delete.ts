"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { PersonalProtectiveEquipment } from "@/modules/personal-protective-equipment/types";

export const deletePersonalProtectiveEquipment = async (
  id: number,
): Promise<ActionResponse<PersonalProtectiveEquipment>> => {
  if (!(await hasPermissions({ "personal-protective-equipment": ["delete"] }))) forbidden();

  try {
    const riskCount = await prisma.risk.count({
      where: { personalProtectiveEquipment: { some: { id } } },
    });

    if (riskCount > 0) {
      return {
        success: false,
        data: {
          message:
            "No se puede eliminar el elemento de protección personal porque está referenciado por uno o más riesgos.",
          errors: [],
        },
      };
    }

    const item = await prisma.personalProtectiveEquipment.delete({
      where: { id },
    });

    revalidatePath("/config/elementos-de-proteccion-personal");

    return { success: true, data: item };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar el elemento de protección personal",
        errors: [error],
      },
    };
  }
};

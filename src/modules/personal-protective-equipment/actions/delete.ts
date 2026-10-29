"use server";

import { revalidatePath, updateTag } from "next/cache";

import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";

export async function deletePersonalProtectiveEquipment(id: number): Promise<ActionResponse<null>> {
  try {
    await prisma.personalProtectiveEquipment.delete({
      where: { id },
    });
    updateTag("personal-protective-equipment");
    revalidatePath("/elementos-proteccion-personal");

    return { success: true, data: null };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar el elemento de protección personal.",
        errors: [error],
      },
    };
  }
}

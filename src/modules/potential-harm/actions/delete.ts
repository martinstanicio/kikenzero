"use server";

import { revalidatePath, updateTag } from "next/cache";

import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";

export async function deletePotentialHarm(id: number): Promise<ActionResponse<null>> {
  try {
    await prisma.potentialHarm.delete({
      where: { id },
    });
    updateTag("potential-harms");
    revalidatePath("/danos-potenciales");

    return { success: true, data: null };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar el daño potencial.",
        errors: [error],
      },
    };
  }
}

"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";

export async function deleteCorporateSafetyProgram(id: number): Promise<ActionResponse<null>> {
  try {
    await prisma.corporateSafetyProgram.delete({
      where: { id },
    });
    revalidatePath("/programas-seguridad");

    return { success: true, data: null };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar el programa corporativo de seguridad.",
        errors: [error],
      },
    };
  }
}

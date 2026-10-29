"use server";

import { revalidatePath, updateTag } from "next/cache";

import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";

export async function deleteInjuryConsequence(id: number): Promise<ActionResponse<null>> {
  try {
    await prisma.injuryConsequence.delete({
      where: { id },
    });
    updateTag("injury-consequences");
    revalidatePath("/consecuencias-lesiones");

    return { success: true, data: null };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar la consecuencia / lesión.",
        errors: [error],
      },
    };
  }
}

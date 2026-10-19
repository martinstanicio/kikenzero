"use server";

import type { Measure } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";

export async function getMeasures(): Promise<ActionResponse<Measure[]>> {
  try {
    const measures = await prisma.measure.findMany({
      orderBy: { id: "asc" },
    });

    return { success: true, data: measures };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener las medidas.",
        errors: [error],
      },
    };
  }
}

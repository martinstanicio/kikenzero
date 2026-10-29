"use server";

import { cacheTag } from "next/cache";

import type { Measure } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";

export async function getMeasures(): Promise<ActionResponse<Measure[]>> {
  "use cache";
  cacheTag("measures");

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

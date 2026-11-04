"use server";

import { cache } from "react";

import type { Measure } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";

export const getMeasures = cache(async (): Promise<ActionResponse<Measure[]>> => {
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
});

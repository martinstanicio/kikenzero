"use server";

import { cache } from "react";

import type { PotentialHarm } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";

export const getPotentialHarms = cache(async (): Promise<ActionResponse<PotentialHarm[]>> => {
  try {
    const items = await prisma.potentialHarm.findMany();

    return { success: true, data: items };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener los daños potenciales.",
        errors: [error],
      },
    };
  }
});

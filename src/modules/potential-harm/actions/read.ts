"use server";

import { cacheTag } from "next/cache";

import type { PotentialHarm } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";

export async function getPotentialHarms(): Promise<ActionResponse<PotentialHarm[]>> {
  "use cache";
  cacheTag("potential-harms");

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
}

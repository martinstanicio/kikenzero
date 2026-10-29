"use server";

import { cacheTag } from "next/cache";

import type { InjuryConsequence } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";

export async function getInjuryConsequences(): Promise<ActionResponse<InjuryConsequence[]>> {
  "use cache";
  cacheTag("injury-consequences");

  try {
    const items = await prisma.injuryConsequence.findMany();

    return { success: true, data: items };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener las consecuencias / lesiones.",
        errors: [error],
      },
    };
  }
}

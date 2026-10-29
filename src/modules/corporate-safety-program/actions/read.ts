"use server";

import { cacheTag } from "next/cache";

import type { CorporateSafetyProgram } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";

export async function getCorporateSafetyPrograms(): Promise<
  ActionResponse<CorporateSafetyProgram[]>
> {
  "use cache";
  cacheTag("corporate-safety-programs");

  try {
    const items = await prisma.corporateSafetyProgram.findMany();

    return { success: true, data: items };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener los programas corporativos de seguridad.",
        errors: [error],
      },
    };
  }
}

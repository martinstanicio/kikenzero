"use server";

import { cache } from "react";

import type { CorporateSafetyProgram } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";

export const getCorporateSafetyPrograms = cache(
  async (): Promise<ActionResponse<CorporateSafetyProgram[]>> => {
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
  },
);

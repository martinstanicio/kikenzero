"use server";

import { cache } from "react";

import type { InjuryConsequence } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";

export const getInjuryConsequences = cache(
  async (): Promise<ActionResponse<InjuryConsequence[]>> => {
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
  },
);

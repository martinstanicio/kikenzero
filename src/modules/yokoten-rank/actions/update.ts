"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import {
  type YokotenRank,
  type YokotenRankForm,
  yokotenRankFormSchema,
} from "@/modules/yokoten-rank/types";

export const updateYokotenRank = async (
  id: number,
  data: YokotenRankForm,
): Promise<ActionResponse<YokotenRank>> => {
  if (!(await hasPermissions({ "yokoten-rank": ["update"] }))) forbidden();

  try {
    const validated = yokotenRankFormSchema.parse(data);

    const existing = await prisma.yokotenRank.findFirst({
      where: {
        name: validated.name,
        id: { not: id },
      },
    });

    if (existing) {
      return {
        success: false,
        data: {
          message: `Ya existe otro rango de yokoten con el nombre "${validated.name}".`,
          errors: [],
        },
      };
    }

    const yokotenRank = await prisma.yokotenRank.update({
      where: { id },
      data: validated,
    });

    revalidatePath("/config/rangos-de-yokoten");
    revalidatePath("/incidentes/nuevo");

    return { success: true, data: yokotenRank };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        data: {
          message: error.issues[0]?.message || "Error de validación",
          errors: error.issues,
        },
      };
    }

    return {
      success: false,
      data: {
        message: "Error al actualizar el rango de yokoten",
        errors: [error],
      },
    };
  }
};

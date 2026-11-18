"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import {
  type QuickObservation,
  type QuickObservationForm,
  quickObservationFormSchema,
} from "@/modules/quick-observation/types";
import { generateCode } from "@/modules/quick-observation/util";

export const createQuickObservation = async (
  data: QuickObservationForm,
): Promise<ActionResponse<QuickObservation>> => {
  if (!(await hasPermissions({ "quick-observation": ["create"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const validated = quickObservationFormSchema.parse(data);
    const code = await generateCode();

    const { potentialHarmsIds, ...observationData } = validated;

    const observation = await prisma.quickObservation.create({
      data: {
        ...observationData,
        code,
        reporterId: Number(user.id),
        potentialHarms: {
          connect: potentialHarmsIds.map((id) => ({ id })),
        },
      },
    });

    revalidatePath("/observaciones-rapidas");

    return { success: true, data: observation };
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
        message: "Error al crear la observación rápida",
        errors: [error],
      },
    };
  }
};

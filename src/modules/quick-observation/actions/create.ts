"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { resolveIncidentDepartmentId } from "@/modules/incident/util";
import {
  type QuickObservation,
  type QuickObservationForm,
  quickObservationFormSchema,
} from "@/modules/quick-observation/types";

export const createQuickObservation = async (
  data: QuickObservationForm,
): Promise<ActionResponse<QuickObservation>> => {
  if (!(await hasPermissions({ "quick-observation": ["create"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const validated = quickObservationFormSchema.parse(data);

    if (validated.newDepartment && !(await hasPermissions({ department: ["create"] }))) {
      forbidden();
    }

    const { potentialHarmsIds, departmentId, newDepartment, attachmentsIds, ...observationData } =
      validated;

    let createdDepartment = false;

    const observation = newDepartment
      ? await prisma.$transaction(async (tx) => {
          const departmentResult = await resolveIncidentDepartmentId(
            tx,
            departmentId,
            newDepartment,
            Number(user.id),
            new Date(),
          );

          createdDepartment = departmentResult.created;

          return tx.quickObservation.create({
            data: {
              ...observationData,
              departmentId: departmentResult.departmentId,
              createdBy: Number(user.id),
              potentialHarms: {
                connect: potentialHarmsIds.map((id) => ({ id })),
              },
              attachments: {
                connect: attachmentsIds.map((id) => ({ id })),
              },
            },
          });
        })
      : await prisma.quickObservation.create({
          data: {
            ...observationData,
            departmentId: departmentId!,
            createdBy: Number(user.id),
            potentialHarms: {
              connect: potentialHarmsIds.map((id) => ({ id })),
            },
            attachments: {
              connect: attachmentsIds.map((id) => ({ id })),
            },
          },
        });

    revalidatePath("/observaciones-rapidas");

    if (createdDepartment) {
      revalidatePath("/config/departamentos");
      revalidatePath("/incidentes/nuevo");
      revalidatePath("/observaciones-rapidas/nueva");
    }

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

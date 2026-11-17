"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { Incident, IncidentForm, incidentFormSchema } from "@/modules/incident/types";
import { generateTitle } from "@/modules/incident/util";

export const createIncident = async (data: IncidentForm): Promise<ActionResponse<Incident>> => {
  if (!(await hasPermissions({ incident: ["create"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const validated = incidentFormSchema.parse(data);
    const title = await generateTitle(validated);

    const {
      involvedEmployeesIds,
      witnessEmployeesIds,
      involvedExternalPeopleIds,
      witnessExternalPeopleIds,
      classificationsIds,
      attachmentsIds,
      ...incidentData
    } = validated;

    const incident = await prisma.incident.create({
      data: {
        ...incidentData,
        title,
        createdBy: Number(user.id),
        involvedEmployees: {
          connect: involvedEmployeesIds.map((id) => ({ id })),
        },
        witnessEmployees: {
          connect: witnessEmployeesIds.map((id) => ({ id })),
        },
        involvedExternalPeople: {
          connect: involvedExternalPeopleIds.map((id) => ({ id })),
        },
        witnessExternalPeople: {
          connect: witnessExternalPeopleIds.map((id) => ({ id })),
        },
        classifications: {
          connect: classificationsIds.map((id) => ({ id })),
        },
        attachments: {
          connect: attachmentsIds.map((id) => ({ id })),
        },
      },
    });

    revalidatePath("/incidentes");

    return { success: true, data: incident };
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
        message: "Error al crear el incidente",
        errors: [error],
      },
    };
  }
};

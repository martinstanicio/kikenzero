"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { type Incident, type IncidentForm, incidentFormSchema } from "@/modules/incident/types";
import { generateTitle, toIncident } from "@/modules/incident/util";

export const createIncident = async (data: IncidentForm): Promise<ActionResponse<Incident>> => {
  if (!(await hasPermissions({ incident: ["create"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const validated = incidentFormSchema.parse(data);
    const title = await generateTitle(validated);
    const now = new Date();

    const {
      involvedEmployeesIds,
      witnessEmployeesIds,
      involvedExternalPeopleIds,
      witnessExternalPeopleIds,
      classificationsIds,
      attachmentsIds,
      area,
      ...incidentData
    } = validated;

    const incident = await prisma.$transaction(async (tx) => {
      const createdIncident = await tx.incident.create({
        data: {},
      });

      const version = await tx.incidentVersion.create({
        data: {
          incidentId: createdIncident.id,
          ...incidentData,
          area: area?.trim() || null,
          title,
          active: true,
          updatedAt: now,
          updatedBy: Number(user.id),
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

      return toIncident(createdIncident.id, version);
    });

    revalidatePath("/incidentes");
    revalidatePath("/");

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

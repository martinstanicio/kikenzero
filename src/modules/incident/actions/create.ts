"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";

import { Incident, IncidentForm, incidentFormSchema } from "../types";
import { generateTitle } from "../util";

export const createIncident = async (
  data: IncidentForm,
  createdBy: number,
): Promise<ActionResponse<Incident>> => {
  if (!(await hasPermissions({ incident: ["create"] }))) forbidden();

  try {
    const validated = incidentFormSchema.parse(data);
    const title = await generateTitle(validated);

    const incident = await prisma.incident.create({
      data: {
        ...validated,
        title,
        createdBy,
        involvedEmployees: {
          connect: validated.involvedEmployeesIds.map((id) => ({ id })),
        },
        witnessEmployees: {
          connect: validated.witnessEmployeesIds.map((id) => ({ id })),
        },
        involvedExternalPeople: {
          connect: validated.involvedExternalPeopleIds.map((id) => ({ id })),
        },
        witnessExternalPeople: {
          connect: validated.witnessExternalPeopleIds.map((id) => ({ id })),
        },
        classifications: {
          connect: validated.classificationsIds.map((id) => ({ id })),
        },
        attachments: {
          connect: validated.attachmentsIds.map((id) => ({ id })),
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

"use server";

import { cacheTag, revalidatePath, updateTag } from "next/cache";
import { z } from "zod";

import type { Incident } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { withPermission } from "@/lib/with-permission";

import { IncidentForm, incidentFormSchema } from "../types";
import { generateTitle } from "../util";

export const createIncident = withPermission(
  { incident: ["create"] },
  async (data: IncidentForm, createdBy: number): Promise<ActionResponse<Incident>> => {
    "use cache";
    cacheTag("incidents");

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

      updateTag("incidents");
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
  },
);

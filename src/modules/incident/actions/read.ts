"use server";

import { cache } from "react";

import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { withPermission } from "@/lib/with-permission";
import type { IncidentWithCreatorSeverity, IncidentWithDetails } from "@/modules/incident/types";

export const getIncidents = withPermission(
  { incident: ["read"] },
  cache(async (): Promise<ActionResponse<IncidentWithCreatorSeverity[]>> => {
    try {
      const incidents = await prisma.incident.findMany({
        where: { deletedAt: null },
        include: {
          creator: true,
          severity: true,
        },
        orderBy: {
          incidentDateTime: "desc",
        },
      });

      return { success: true, data: incidents };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener los incidentes",
          errors: [error],
        },
      };
    }
  }),
);

export const getIncident = withPermission(
  { incident: ["read"] },
  cache(async (title: string): Promise<ActionResponse<IncidentWithDetails>> => {
    try {
      const incident = await prisma.incident.findFirst({
        where: { title },
        include: {
          creator: true,
          deleter: true,
          severity: true,
          manager: true,
          involvedEmployees: true,
          involvedExternalPeople: true,
          attachments: true,
          classifications: true,
          witnessEmployees: true,
          witnessExternalPeople: true,
          shopAxis: true,
          operationProcedure: true,
          workClassification: true,
          degreeOfInjury: true,
          yokotenRank: true,
          employmentType: true,
          workFrequency: true,
          jobType: true,
        },
      });

      if (!incident) {
        return {
          success: false,
          data: {
            message: "Incidente no encontrado",
            errors: ["Incidente no encontrado"],
          },
        };
      }

      return { success: true, data: incident };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener el incidente",
          errors: [error],
        },
      };
    }
  }),
);

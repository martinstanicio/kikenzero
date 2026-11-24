"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type {
  IncidentWithCreatorDepartmentInvolvedPeopleSeverity,
  IncidentWithDetails,
} from "@/modules/incident/types";

export const getIncidents = cache(
  async (): Promise<ActionResponse<IncidentWithCreatorDepartmentInvolvedPeopleSeverity[]>> => {
    if (!(await hasPermissions({ incident: ["read"] }))) forbidden();

    try {
      const incidents = await prisma.incident.findMany({
        where: { deletedAt: null },
        include: {
          creator: { include: { roles: true } },
          severity: true,
          involvedEmployees: { include: { roles: true } },
          involvedExternalPeople: true,
          department: true,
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
  },
);

export const getIncident = cache(
  async (title: string): Promise<ActionResponse<IncidentWithDetails>> => {
    if (!(await hasPermissions({ incident: ["read"] }))) forbidden();

    let incident;

    try {
      incident = await prisma.incident.findFirst({
        where: { title },
        include: {
          creator: { include: { roles: true } },
          deleter: { include: { roles: true } },
          severity: true,
          department: true,
          manager: { include: { roles: true } },
          involvedEmployees: { include: { roles: true } },
          involvedExternalPeople: true,
          attachments: true,
          classifications: true,
          witnessEmployees: { include: { roles: true } },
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
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener el incidente",
          errors: [error],
        },
      };
    }

    if (!incident) notFound();

    return { success: true, data: incident };
  },
);

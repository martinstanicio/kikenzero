"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type {
  IncidentWithCreatorDepartmentSeverity,
  IncidentWithDetails,
  SeverityWithLatestIncident,
} from "@/modules/incident/types";

export const getIncidents = cache(
  async (): Promise<ActionResponse<IncidentWithCreatorDepartmentSeverity[]>> => {
    if (!(await hasPermissions({ incident: ["read"] }))) forbidden();

    try {
      const incidents = await prisma.incident.findMany({
        where: { deletedAt: null },
        include: {
          creator: true,
          severity: true,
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
          creator: true,
          deleter: true,
          severity: true,
          department: true,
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

export const getSeveritiesWithLatestIncident = cache(
  async (): Promise<ActionResponse<SeverityWithLatestIncident[]>> => {
    if (!(await hasPermissions({ incident: ["read"] }))) forbidden();

    try {
      const severitiesWithLatestIncident = await prisma.severity.findMany({
        where: { isActive: true },
        orderBy: { id: "asc" },
        include: {
          incidents: {
            where: { deletedAt: null },
            orderBy: { incidentDateTime: "desc" },
            take: 1,
            select: {
              id: true,
              title: true,
              incidentDateTime: true,
            },
          },
        },
      });

      return { success: true, data: severitiesWithLatestIncident };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener las estadísticas de severidad",
          errors: [error],
        },
      };
    }
  },
);

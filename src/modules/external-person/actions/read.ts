"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_INCLUDE, LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type {
  ExternalPerson,
  ExternalPersonParticipation,
  ExternalPersonWithCount,
} from "@/modules/external-person/types";
import { toExternalPerson } from "@/modules/external-person/util";

export const getExternalPeople = cache(async (): Promise<ActionResponse<ExternalPerson[]>> => {
  if (!(await hasPermissions({ "external-person": ["read"] }))) forbidden();

  try {
    const externalPeople = await prisma.externalPerson.findMany({
      include: LATEST_VERSION_INCLUDE,
    });

    const activeExternalPeople = externalPeople
      .flatMap((externalPerson) => {
        const latestVersion = externalPerson.versions[0];
        if (!latestVersion || !latestVersion.active) return [];

        return [toExternalPerson(externalPerson.id, latestVersion)];
      })
      .sort((a, b) => a.name.localeCompare(b.name));

    return { success: true, data: activeExternalPeople };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener las personas externas",
        errors: [error],
      },
    };
  }
});

export const getExternalPeopleWithCount = cache(
  async (): Promise<ActionResponse<ExternalPersonWithCount[]>> => {
    if (!(await hasPermissions({ "external-person": ["read"] }))) forbidden();

    try {
      const externalPeople = await prisma.externalPerson.findMany({
        include: {
          versions: {
            orderBy: LATEST_VERSION_ORDER_BY,
            take: 1,
          },
          involvedIncidentVersions: {
            select: { incidentId: true },
          },
          witnessIncidentVersions: {
            select: { incidentId: true },
          },
        },
      });

      const activeExternalPeople = externalPeople
        .flatMap((externalPerson) => {
          const latestVersion = externalPerson.versions[0];
          if (!latestVersion || !latestVersion.active) return [];

          return [
            {
              ...toExternalPerson(externalPerson.id, latestVersion),
              _count: {
                involvedIncidents: new Set(
                  externalPerson.involvedIncidentVersions.map((v) => v.incidentId),
                ).size,
                witnessIncidents: new Set(
                  externalPerson.witnessIncidentVersions.map((v) => v.incidentId),
                ).size,
              },
            },
          ];
        })
        .sort((a, b) => a.name.localeCompare(b.name));

      return { success: true, data: activeExternalPeople };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener las personas externas",
          errors: [error],
        },
      };
    }
  },
);

export const getExternalPerson = cache(
  async (id: number): Promise<ActionResponse<ExternalPerson & { active: boolean }>> => {
    if (!(await hasPermissions({ "external-person": ["read"] }))) forbidden();

    let externalPerson;

    try {
      externalPerson = await prisma.externalPerson.findUnique({
        where: { id },
        include: LATEST_VERSION_INCLUDE,
      });
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener la persona externa",
          errors: [error],
        },
      };
    }

    const latestVersion = externalPerson?.versions[0];
    if (!externalPerson || !latestVersion) notFound();

    return {
      success: true,
      data: {
        ...toExternalPerson(externalPerson.id, latestVersion),
        active: latestVersion.active,
      },
    };
  },
);

export const getExternalPersonUsageCount = cache(
  async (id: number): Promise<ActionResponse<number>> => {
    if (!(await hasPermissions({ "external-person": ["read"] }))) forbidden();

    let externalPerson;

    try {
      externalPerson = await prisma.externalPerson.findUnique({
        where: { id },
        include: {
          _count: {
            select: {
              involvedIncidentVersions: true,
              witnessIncidentVersions: true,
            },
          },
        },
      });
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener las referencias de la persona externa",
          errors: [error],
        },
      };
    }

    if (!externalPerson) notFound();

    return {
      success: true,
      data:
        externalPerson._count.involvedIncidentVersions +
        externalPerson._count.witnessIncidentVersions,
    };
  },
);

export const getExternalPersonParticipation = cache(
  async (id: number): Promise<ActionResponse<ExternalPersonParticipation>> => {
    if (!(await hasPermissions({ "external-person": ["read"] }))) forbidden();

    try {
      const canReadIncidents = await hasPermissions({ incident: ["read"] });

      if (!canReadIncidents) {
        return {
          success: true,
          data: {
            involvedIncidents: [],
            witnessIncidents: [],
          },
        };
      }

      const incidents = await prisma.incident.findMany({
        where: {
          versions: {
            some: {
              OR: [
                { involvedExternalPeople: { some: { id } } },
                { witnessExternalPeople: { some: { id } } },
              ],
            },
          },
        },
        include: {
          versions: {
            orderBy: LATEST_VERSION_ORDER_BY,
            take: 1,
            select: {
              code: true,
              description: true,
              incidentDateTime: true,
              active: true,
              involvedExternalPeople: { select: { id: true } },
              witnessExternalPeople: { select: { id: true } },
            },
          },
        },
      });

      const activeLatestVersions = incidents
        .flatMap((incident) => {
          const latestVersion = incident.versions[0];
          if (!latestVersion || !latestVersion.active) return [];

          return [{ ...latestVersion, id: incident.id }];
        })
        .toSorted((a, b) => b.incidentDateTime.getTime() - a.incidentDateTime.getTime());

      const involvedIncidents: ExternalPersonParticipation["involvedIncidents"] = [];
      const witnessIncidents: ExternalPersonParticipation["witnessIncidents"] = [];

      for (const incident of activeLatestVersions) {
        const item = {
          id: incident.id,
          code: incident.code,
          description: incident.description,
        };

        if (incident.involvedExternalPeople.some((person) => person.id === id)) {
          involvedIncidents.push(item);
        }

        if (incident.witnessExternalPeople.some((person) => person.id === id)) {
          witnessIncidents.push(item);
        }
      }

      return {
        success: true,
        data: {
          involvedIncidents,
          witnessIncidents,
        },
      };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener la participación de la persona externa",
          errors: [error],
        },
      };
    }
  },
);

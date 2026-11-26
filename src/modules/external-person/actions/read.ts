"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type {
  ExternalPerson,
  ExternalPersonVersion,
  ExternalPersonWithCount,
} from "@/modules/external-person/types";
import { toExternalPerson } from "@/modules/external-person/util";

export const getExternalPeople = cache(async (): Promise<ActionResponse<ExternalPerson[]>> => {
  if (!(await hasPermissions({ "external-person": ["read"] }))) forbidden();

  try {
    const externalPeople = await prisma.externalPerson.findMany({
      include: {
        versions: {
          orderBy: LATEST_VERSION_ORDER_BY,
          take: 1,
        },
      },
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
  async (id: number): Promise<ActionResponse<ExternalPerson>> => {
    if (!(await hasPermissions({ "external-person": ["read"] }))) forbidden();

    let externalPerson;

    try {
      externalPerson = await prisma.externalPerson.findUnique({
        where: { id },
        include: {
          versions: {
            orderBy: LATEST_VERSION_ORDER_BY,
            take: 1,
          },
        },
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
    if (!externalPerson || !latestVersion || !latestVersion.active) notFound();

    return { success: true, data: toExternalPerson(externalPerson.id, latestVersion) };
  },
);

export const getExternalPersonVersions = cache(
  async (id: number): Promise<ActionResponse<ExternalPersonVersion[]>> => {
    if (!(await hasPermissions({ "external-person": ["read"] }))) forbidden();

    let externalPerson;

    try {
      externalPerson = await prisma.externalPerson.findUnique({
        where: { id },
        include: {
          versions: {
            orderBy: LATEST_VERSION_ORDER_BY,
            include: {
              updater: true,
            },
          },
        },
      });
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener el historial de la persona externa",
          errors: [error],
        },
      };
    }

    if (!externalPerson) notFound();

    return { success: true, data: externalPerson.versions };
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

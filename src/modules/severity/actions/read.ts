"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type {
  Severity,
  SeverityWithCount,
  SeverityWithLatestIncident,
} from "@/modules/severity/types";

export const getSeverities = cache(async (): Promise<ActionResponse<SeverityWithCount[]>> => {
  if (!(await hasPermissions({ severity: ["read"] }))) forbidden();

  try {
    const severities = await prisma.severity.findMany({
      orderBy: { id: "asc" },
      include: {
        _count: {
          select: { incidents: true },
        },
      },
    });

    return { success: true, data: severities };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener las severidades",
        errors: [error],
      },
    };
  }
});

export const getActiveSeverities = cache(async (): Promise<ActionResponse<Severity[]>> => {
  if (!(await hasPermissions({ severity: ["read"] }))) forbidden();

  try {
    const severities = await prisma.severity.findMany({
      where: { isActive: true },
      orderBy: { id: "asc" },
    });

    return { success: true, data: severities };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener las severidades activas",
        errors: [error],
      },
    };
  }
});

export const getSeverity = cache(async (id: number): Promise<ActionResponse<SeverityWithCount>> => {
  if (!(await hasPermissions({ severity: ["read"] }))) forbidden();

  let severity;

  try {
    severity = await prisma.severity.findUnique({
      where: { id },
      include: {
        _count: {
          select: { incidents: true },
        },
      },
    });
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener la severidad",
        errors: [error],
      },
    };
  }

  if (!severity) notFound();

  return { success: true, data: severity };
});

export const getSeveritiesWithLatestIncident = cache(
  async (): Promise<ActionResponse<SeverityWithLatestIncident[]>> => {
    if (!(await hasPermissions({ severity: ["read"] }))) forbidden();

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

"use server";

import { cacheTag } from "next/cache";

import type { Incident } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { withPermission } from "@/lib/with-permission";

export const getIncidents = withPermission(
  { incident: ["read"] },
  async (): Promise<ActionResponse<Incident[]>> => {
    "use cache";
    cacheTag("incidents");

    try {
      const incidents = await prisma.incident.findMany({
        where: { deletedAt: null },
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

export const getIncident = withPermission(
  { incident: ["read"] },
  async (id: number): Promise<ActionResponse<Incident>> => {
    "use cache";
    cacheTag("incidents");

    try {
      const incident = await prisma.incident.findFirstOrThrow({
        where: { id, deletedAt: null },
      });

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
  },
);

"use server";

import { revalidatePath, updateTag } from "next/cache";

import type { Incident } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { withPermission } from "@/lib/with-permission";

export const deleteIncident = withPermission(
  { incident: ["delete"] },
  async (id: number, deletedBy: number): Promise<ActionResponse<Incident>> => {
    try {
      const incident = await prisma.incident.update({
        where: { id, deletedAt: null, deletedBy: null },
        data: {
          deletedBy,
          deletedAt: new Date(),
        },
      });

      updateTag("incidents");
      revalidatePath("/incidentes");

      return { success: true, data: incident };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al eliminar el incidente",
          errors: [error],
        },
      };
    }
  },
);

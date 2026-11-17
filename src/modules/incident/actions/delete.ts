"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { Incident } from "@/modules/incident/types";

export const deleteIncident = async (id: number): Promise<ActionResponse<Incident>> => {
  if (!(await hasPermissions({ incident: ["delete"] }))) forbidden();

  try {
    const user = await getCurrentUser();

    const incident = await prisma.incident.update({
      where: { id, deletedAt: null, deletedBy: null },
      data: {
        deletedBy: Number(user.id),
        deletedAt: new Date(),
      },
    });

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
};

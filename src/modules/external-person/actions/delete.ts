"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { ExternalPerson } from "@/modules/external-person/types";

export const deleteExternalPerson = async (id: number): Promise<ActionResponse<ExternalPerson>> => {
  if (!(await hasPermissions({ "external-person": ["delete"] }))) forbidden();

  try {
    const incidentCount = await prisma.incident.count({
      where: {
        OR: [
          { involvedExternalPeople: { some: { id } } },
          { witnessExternalPeople: { some: { id } } },
        ],
      },
    });

    if (incidentCount > 0) {
      return {
        success: false,
        data: {
          message:
            "No se puede eliminar la persona externa porque está referenciada por uno o más incidentes.",
          errors: [],
        },
      };
    }

    const externalPerson = await prisma.externalPerson.delete({
      where: { id },
    });

    revalidatePath("/config/personas-externas");
    revalidatePath("/incidentes/nuevo");

    return { success: true, data: externalPerson };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar la persona externa",
        errors: [error],
      },
    };
  }
};

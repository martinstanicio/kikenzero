"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { JobType } from "@/modules/job-type/types";

export const deleteJobType = async (id: number): Promise<ActionResponse<JobType>> => {
  if (!(await hasPermissions({ "job-type": ["delete"] }))) forbidden();

  try {
    const incidentCount = await prisma.incident.count({
      where: { jobTypeId: id },
    });

    if (incidentCount > 0) {
      return {
        success: false,
        data: {
          message:
            "No se puede eliminar el tipo de trabajo porque está referenciado por uno o más incidentes.",
          errors: [],
        },
      };
    }

    const jobType = await prisma.jobType.delete({
      where: { id },
    });

    revalidatePath("/config/tipos-de-trabajo");
    revalidatePath("/incidentes/nuevo");

    return { success: true, data: jobType };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar el tipo de trabajo",
        errors: [error],
      },
    };
  }
};

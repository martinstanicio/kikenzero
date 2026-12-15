"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { type Incident, type IncidentForm, incidentFormSchema } from "@/modules/incident/types";
import {
  generateCode,
  resolveIncidentClassificationIds,
  resolveIncidentDepartmentId,
  toIncident,
} from "@/modules/incident/util";

export const createIncident = async (data: IncidentForm): Promise<ActionResponse<Incident>> => {
  if (!(await hasPermissions({ incident: ["create"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const validated = incidentFormSchema.parse(data);

    if (
      ((validated.newClassifications?.length ?? 0) > 0 &&
        !(await hasPermissions({ classification: ["create"] }))) ||
      (validated.newDepartment && !(await hasPermissions({ department: ["create"] })))
    ) {
      forbidden();
    }

    const code = await generateCode(validated);
    const now = new Date();

    const {
      involvedEmployeesIds,
      witnessEmployeesIds,
      involvedExternalPeopleIds,
      witnessExternalPeopleIds,
      classificationsIds,
      newClassifications = [],
      departmentId,
      newDepartment,
      attachmentsIds,
      area,
      ...incidentData
    } = validated;

    let createdClassificationsCount = 0;
    let createdDepartment = false;

    const incident = await prisma.$transaction(async (tx) => {
      const [{ classificationIds: resolvedClassificationIds, createdCount }, departmentResult] =
        await Promise.all([
          resolveIncidentClassificationIds(
            tx,
            classificationsIds,
            newClassifications,
            Number(user.id),
            now,
          ),
          resolveIncidentDepartmentId(tx, departmentId, newDepartment, Number(user.id), now),
        ]);

      createdClassificationsCount = createdCount;
      createdDepartment = departmentResult.created;

      const createdIncident = await tx.incident.create({
        data: {},
      });

      const version = await tx.incidentVersion.create({
        data: {
          incidentId: createdIncident.id,
          ...incidentData,
          departmentId: departmentResult.departmentId,
          area: area?.trim() || null,
          code,
          active: true,
          updatedAt: now,
          updatedBy: Number(user.id),
          involvedEmployees: {
            connect: involvedEmployeesIds.map((id) => ({ id })),
          },
          witnessEmployees: {
            connect: witnessEmployeesIds.map((id) => ({ id })),
          },
          involvedExternalPeople: {
            connect: involvedExternalPeopleIds.map((id) => ({ id })),
          },
          witnessExternalPeople: {
            connect: witnessExternalPeopleIds.map((id) => ({ id })),
          },
          classifications: {
            connect: resolvedClassificationIds.map((id) => ({ id })),
          },
          attachments: {
            connect: attachmentsIds.map((id) => ({ id })),
          },
        },
      });

      return toIncident(createdIncident.id, version);
    });

    revalidatePath("/incidentes");
    revalidatePath("/");

    if (createdClassificationsCount > 0) {
      revalidatePath("/config/clasificaciones");
      revalidatePath("/incidentes/nuevo");
    }

    if (createdDepartment) {
      revalidatePath("/config/departamentos");
      revalidatePath("/incidentes/nuevo");
      revalidatePath("/observaciones-rapidas/nueva");
    }

    return { success: true, data: incident };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        data: {
          message: error.issues[0]?.message || "Error de validación",
          errors: error.issues,
        },
      };
    }

    return {
      success: false,
      data: {
        message: "Error al crear el incidente",
        errors: [error],
      },
    };
  }
};

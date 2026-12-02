"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import { hasCurrentActionOrigin } from "@/modules/action/util";
import type { Incident } from "@/modules/incident/types";
import { toIncident } from "@/modules/incident/util";

export const deactivateIncident = async (id: number): Promise<ActionResponse<Incident>> => {
  if (!(await hasPermissions({ incident: ["deactivate"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    let title = "";

    const result = await prisma.$transaction(
      async (tx): Promise<ActionResponse<Incident>> => {
        const incident = await tx.incident.findUnique({
          where: { id },
          include: {
            versions: {
              orderBy: LATEST_VERSION_ORDER_BY,
              take: 1,
              include: {
                involvedEmployees: { select: { id: true } },
                witnessEmployees: { select: { id: true } },
                involvedExternalPeople: { select: { id: true } },
                witnessExternalPeople: { select: { id: true } },
                classifications: { select: { id: true } },
                attachments: { select: { id: true } },
              },
            },
          },
        });

        const latestVersion = incident?.versions[0];

        if (!incident || !latestVersion) {
          return {
            success: false,
            data: {
              message: "Incidente no encontrado",
              errors: [],
            },
          };
        }

        if (!latestVersion.active) {
          return {
            success: false,
            data: {
              message: "El incidente ya se encuentra desactivado",
              errors: [],
            },
          };
        }

        if (await hasCurrentActionOrigin(tx, { incidentId: id })) {
          return {
            success: false,
            data: {
              message: "No se puede desactivar un incidente vinculado a una acción vigente",
              errors: [],
            },
          };
        }

        title = latestVersion.title;

        const deactivatedVersion = await tx.incidentVersion.create({
          data: {
            incidentId: id,
            title: latestVersion.title,
            type: latestVersion.type,
            description: latestVersion.description,
            incidentDateTime: latestVersion.incidentDateTime,
            location: latestVersion.location,
            area: latestVersion.area,
            departmentId: latestVersion.departmentId,
            managerId: latestVersion.managerId,
            machineEquipment: latestVersion.machineEquipment,
            severityId: latestVersion.severityId,
            shopAxisId: latestVersion.shopAxisId,
            operationProcedureId: latestVersion.operationProcedureId,
            workClassificationId: latestVersion.workClassificationId,
            degreeOfInjuryId: latestVersion.degreeOfInjuryId,
            yokotenRankId: latestVersion.yokotenRankId,
            employmentTypeId: latestVersion.employmentTypeId,
            workFrequencyId: latestVersion.workFrequencyId,
            jobTypeId: latestVersion.jobTypeId,
            workstationName: latestVersion.workstationName,
            isGrabable: latestVersion.isGrabable,
            isPrivacyCase: latestVersion.isPrivacyCase,
            isOffsite: latestVersion.isOffsite,
            active: false,
            updatedAt: new Date(),
            updatedBy: Number(user.id),
            involvedEmployees: {
              connect: latestVersion.involvedEmployees.map((emp) => ({ id: emp.id })),
            },
            witnessEmployees: {
              connect: latestVersion.witnessEmployees.map((emp) => ({ id: emp.id })),
            },
            involvedExternalPeople: {
              connect: latestVersion.involvedExternalPeople.map((ext) => ({ id: ext.id })),
            },
            witnessExternalPeople: {
              connect: latestVersion.witnessExternalPeople.map((ext) => ({ id: ext.id })),
            },
            classifications: {
              connect: latestVersion.classifications.map((cls) => ({ id: cls.id })),
            },
            attachments: {
              connect: latestVersion.attachments.map((file) => ({ id: file.id })),
            },
          },
        });

        return {
          success: true,
          data: toIncident(id, deactivatedVersion),
        };
      },
      { isolationLevel: "Serializable" },
    );

    if (!result.success) return result;

    revalidatePath("/incidentes");
    revalidatePath("/");
    revalidatePath(`/incidentes/${title}`);

    return result;
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al desactivar el incidente",
        errors: [error],
      },
    };
  }
};

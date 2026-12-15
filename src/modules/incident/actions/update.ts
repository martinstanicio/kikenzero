"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import { deleteFileIfUnreferenced } from "@/modules/file/storage";
import { type Incident, type IncidentForm, incidentFormSchema } from "@/modules/incident/types";
import {
  generateCode,
  hasIncidentChanges,
  resolveIncidentClassificationIds,
  resolveIncidentDepartmentId,
  toIncident,
} from "@/modules/incident/util";

export const updateIncident = async (
  id: number,
  data: IncidentForm,
): Promise<ActionResponse<Incident>> => {
  if (!(await hasPermissions({ incident: ["update"] }))) forbidden();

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

    let hasChanges = false;
    let previousCode = "";
    let nextCode = "";
    let removedAttachmentIds: number[] = [];
    let createdClassificationsCount = 0;
    let createdDepartment = false;

    const result = await prisma.$transaction(async (tx): Promise<ActionResponse<Incident>> => {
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
            message: "No se puede modificar un incidente desactivado",
            errors: [],
          },
        };
      }

      if (!hasIncidentChanges(latestVersion, validated)) {
        return {
          success: true,
          data: toIncident(id, latestVersion),
        };
      }

      previousCode = latestVersion.code;

      const codeInputsChanged =
        latestVersion.incidentDateTime.toISOString().slice(0, 10) !==
          validated.incidentDateTime.toISOString().slice(0, 10) ||
        latestVersion.severityId !== validated.severityId ||
        latestVersion.type !== validated.type;

      nextCode = codeInputsChanged ? await generateCode(validated, id) : latestVersion.code;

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

      const now = new Date();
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

      const nextVersion = await tx.incidentVersion.create({
        data: {
          incidentId: id,
          ...incidentData,
          departmentId: departmentResult.departmentId,
          area: area?.trim() || null,
          code: nextCode,
          active: true,
          updatedAt: now,
          updatedBy: Number(user.id),
          involvedEmployees: {
            connect: involvedEmployeesIds.map((empId) => ({ id: empId })),
          },
          witnessEmployees: {
            connect: witnessEmployeesIds.map((empId) => ({ id: empId })),
          },
          involvedExternalPeople: {
            connect: involvedExternalPeopleIds.map((extId) => ({ id: extId })),
          },
          witnessExternalPeople: {
            connect: witnessExternalPeopleIds.map((extId) => ({ id: extId })),
          },
          classifications: {
            connect: resolvedClassificationIds.map((clsId) => ({ id: clsId })),
          },
          attachments: {
            connect: attachmentsIds.map((fileId) => ({ id: fileId })),
          },
        },
      });

      removedAttachmentIds = latestVersion.attachments
        .map((a) => a.id)
        .filter((fileId) => !attachmentsIds.includes(fileId));
      hasChanges = true;

      return {
        success: true,
        data: toIncident(id, nextVersion),
      };
    });

    if (!result.success) return result;

    if (hasChanges) {
      revalidatePath("/incidentes");
      revalidatePath("/");
      revalidatePath(`/incidentes/${previousCode}`);
      if (nextCode !== previousCode) {
        revalidatePath(`/incidentes/${nextCode}`);
      }
      if (createdClassificationsCount > 0) {
        revalidatePath("/config/clasificaciones");
        revalidatePath("/incidentes/nuevo");
      }
      if (createdDepartment) {
        revalidatePath("/config/departamentos");
        revalidatePath("/incidentes/nuevo");
        revalidatePath("/observaciones-rapidas/nueva");
      }
      await Promise.allSettled(
        removedAttachmentIds.map((fileId) => deleteFileIfUnreferenced(fileId)),
      );
    }

    return result;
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
        message: "Error al actualizar el incidente",
        errors: [error],
      },
    };
  }
};

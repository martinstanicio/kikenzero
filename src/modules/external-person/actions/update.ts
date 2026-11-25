"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import {
  type ExternalPerson,
  type ExternalPersonForm,
  externalPersonFormSchema,
} from "@/modules/external-person/types";
import {
  LATEST_EXTERNAL_PERSON_VERSION_ORDER_BY,
  hasExternalPersonChanges,
  toExternalPerson,
} from "@/modules/external-person/util";

export const updateExternalPerson = async (
  id: number,
  data: ExternalPersonForm,
): Promise<ActionResponse<ExternalPerson>> => {
  if (!(await hasPermissions({ "external-person": ["update"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const validated = externalPersonFormSchema.parse(data);
    let hasChanges = false;

    const result = await prisma.$transaction(
      async (tx): Promise<ActionResponse<ExternalPerson>> => {
        const latestVersion = await tx.externalPersonVersion.findFirst({
          where: { externalPersonId: id },
          orderBy: LATEST_EXTERNAL_PERSON_VERSION_ORDER_BY,
        });

        if (!latestVersion) {
          return {
            success: false,
            data: {
              message: "Persona externa no encontrada",
              errors: [],
            },
          };
        }

        if (!latestVersion.active) {
          return {
            success: false,
            data: {
              message: "No se puede modificar una persona externa eliminada",
              errors: [],
            },
          };
        }

        if (!hasExternalPersonChanges(latestVersion, validated)) {
          return {
            success: true,
            data: toExternalPerson(id, latestVersion),
          };
        }

        const nextVersion = await tx.externalPersonVersion.create({
          data: {
            externalPersonId: id,
            name: validated.name,
            phone: validated.phone || null,
            email: validated.email || null,
            notes: validated.notes || null,
            active: true,
            updatedAt: new Date(),
            updatedBy: Number(user.id),
          },
        });

        hasChanges = true;

        return {
          success: true,
          data: toExternalPerson(id, nextVersion),
        };
      },
    );

    if (!result.success) return result;

    if (hasChanges) {
      revalidatePath("/personas-externas");
      revalidatePath(`/personas-externas/${id}`);
      revalidatePath("/incidentes/nuevo");
      revalidatePath("/incidentes");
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
        message: "Error al actualizar la persona externa",
        errors: [error],
      },
    };
  }
};

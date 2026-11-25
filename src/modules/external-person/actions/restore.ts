"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { ExternalPerson } from "@/modules/external-person/types";
import {
  LATEST_EXTERNAL_PERSON_VERSION_ORDER_BY,
  toExternalPerson,
} from "@/modules/external-person/util";

export const restoreExternalPerson = async (
  id: number,
): Promise<ActionResponse<ExternalPerson>> => {
  if (!(await hasPermissions({ "external-person": ["restore"] }))) forbidden();

  try {
    const user = await getCurrentUser();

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

        if (latestVersion.active) {
          return {
            success: false,
            data: {
              message: "La persona externa ya se encuentra activa",
              errors: [],
            },
          };
        }

        const restoredVersion = await tx.externalPersonVersion.create({
          data: {
            externalPersonId: id,
            name: latestVersion.name,
            phone: latestVersion.phone,
            email: latestVersion.email,
            notes: latestVersion.notes,
            active: true,
            updatedAt: new Date(),
            updatedBy: Number(user.id),
          },
        });

        return {
          success: true,
          data: toExternalPerson(id, restoredVersion),
        };
      },
    );

    if (!result.success) return result;

    revalidatePath("/personas-externas");
    revalidatePath(`/personas-externas/${id}`);
    revalidatePath("/incidentes/nuevo");

    return result;
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al reactivar la persona externa",
        errors: [error],
      },
    };
  }
};

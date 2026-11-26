"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { ExternalPerson } from "@/modules/external-person/types";
import { toExternalPerson } from "@/modules/external-person/util";

export const deactivateExternalPerson = async (
  id: number,
): Promise<ActionResponse<ExternalPerson>> => {
  if (!(await hasPermissions({ "external-person": ["deactivate"] }))) forbidden();

  try {
    const user = await getCurrentUser();

    const result = await prisma.$transaction(
      async (tx): Promise<ActionResponse<ExternalPerson>> => {
        const latestVersion = await tx.externalPersonVersion.findFirst({
          where: { externalPersonId: id },
          orderBy: LATEST_VERSION_ORDER_BY,
        });

        if (!latestVersion) {
          return {
            success: false,
            data: {
              message: "Registro no encontrado",
              errors: [],
            },
          };
        }

        if (!latestVersion.active) {
          return {
            success: false,
            data: {
              message: "El registro ya se encuentra desactivada",
              errors: [],
            },
          };
        }

        const deactivatedVersion = await tx.externalPersonVersion.create({
          data: {
            externalPersonId: id,
            name: latestVersion.name,
            phone: latestVersion.phone,
            email: latestVersion.email,
            notes: latestVersion.notes,
            active: false,
            updatedAt: new Date(),
            updatedBy: Number(user.id),
          },
        });

        return {
          success: true,
          data: toExternalPerson(id, deactivatedVersion),
        };
      },
    );

    if (!result.success) return result;

    revalidatePath("/personas-externas");
    revalidatePath("/incidentes/nuevo");
    revalidatePath(`/personas-externas/${id}`);

    return result;
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al desactivar la persona externa",
        errors: [error],
      },
    };
  }
};

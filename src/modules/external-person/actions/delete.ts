"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { ExternalPerson } from "@/modules/external-person/types";
import { toExternalPerson } from "@/modules/external-person/util";

export const deleteExternalPerson = async (id: number): Promise<ActionResponse<ExternalPerson>> => {
  if (!(await hasPermissions({ "external-person": ["delete"] }))) forbidden();

  try {
    const result = await prisma.$transaction(
      async (tx): Promise<ActionResponse<ExternalPerson>> => {
        const entity = await tx.externalPerson.findUnique({
          where: { id },
          include: {
            versions: {
              orderBy: LATEST_VERSION_ORDER_BY,
              take: 1,
            },
            _count: {
              select: { involvedIncidentVersions: true, witnessIncidentVersions: true },
            },
          },
        });

        const latestVersion = entity?.versions[0];

        if (!entity || !latestVersion) {
          return {
            success: false,
            data: {
              message: "Registro no encontrado",
              errors: [],
            },
          };
        }

        const usageCount =
          entity._count.involvedIncidentVersions + entity._count.witnessIncidentVersions;

        if (usageCount > 0) {
          return {
            success: false,
            data: {
              message:
                "No se puede eliminar la persona externa porque está referenciado por otros registros.",
              errors: [],
            },
          };
        }

        await tx.externalPersonVersion.deleteMany({ where: { externalPersonId: id } });
        await tx.externalPerson.delete({ where: { id } });

        return {
          success: true,
          data: toExternalPerson(id, latestVersion),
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
        message: "Error al eliminar la persona externa",
        errors: [error],
      },
    };
  }
};

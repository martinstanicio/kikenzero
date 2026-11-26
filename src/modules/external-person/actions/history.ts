"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { ExternalPersonVersion } from "@/modules/external-person/types";

export const getExternalPersonVersions = cache(
  async (id: number): Promise<ActionResponse<ExternalPersonVersion[]>> => {
    if (!(await hasPermissions({ "external-person": ["history"] }))) forbidden();

    let externalPerson;

    try {
      externalPerson = await prisma.externalPerson.findUnique({
        where: { id },
        include: {
          versions: {
            orderBy: LATEST_VERSION_ORDER_BY,
            include: {
              updater: true,
            },
          },
        },
      });
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener el historial de la persona externa",
          errors: [error],
        },
      };
    }

    if (!externalPerson) notFound();

    return { success: true, data: externalPerson.versions };
  },
);

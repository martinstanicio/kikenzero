"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { type BosTemplateVersion, bosTemplateHistoryInclude } from "@/modules/bos-template/types";

export const getBosTemplateVersions = cache(
  async (id: number): Promise<ActionResponse<BosTemplateVersion[]>> => {
    if (!(await hasPermissions({ "bos-template": ["history"] }))) forbidden();

    let template;

    try {
      template = await prisma.bosTemplate.findUnique({
        where: { id },
        include: bosTemplateHistoryInclude,
      });
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener el historial de la plantilla BOS",
          errors: [error],
        },
      };
    }

    if (!template) notFound();

    return { success: true, data: template.versions };
  },
);

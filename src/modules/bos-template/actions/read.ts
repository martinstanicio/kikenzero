"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import {
  type BosTemplateListItem,
  type BosTemplateWithDetails,
  bosTemplateLatestInclude,
} from "@/modules/bos-template/types";
import { toBosTemplateListItem, toBosTemplateWithDetails } from "@/modules/bos-template/util";

export const getBosTemplates = cache(async (): Promise<ActionResponse<BosTemplateListItem[]>> => {
  if (!(await hasPermissions({ "bos-template": ["read"] }))) forbidden();

  try {
    const canManage = await hasPermissions({ "bos-template": ["update"] });

    const templates = await prisma.bosTemplate.findMany({
      include: bosTemplateLatestInclude,
      orderBy: { code: "desc" },
    });

    const mappedTemplates = templates.flatMap((template) => {
      const mapped = toBosTemplateListItem(template);

      if (!mapped) return [];

      if (!canManage && !mapped.active) return [];

      return [mapped];
    });

    return { success: true, data: mappedTemplates };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener las plantillas BOS",
        errors: [error],
      },
    };
  }
});

export const getBosTemplate = cache(
  async (code: string): Promise<ActionResponse<BosTemplateWithDetails>> => {
    if (!(await hasPermissions({ "bos-template": ["read"] }))) forbidden();

    const canManage = await hasPermissions({ "bos-template": ["update"] });
    let template = null;

    try {
      template = await prisma.bosTemplate.findUnique({
        where: { code },
        include: bosTemplateLatestInclude,
      });
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener la plantilla BOS",
          errors: [error],
        },
      };
    }

    const mapped = template ? toBosTemplateWithDetails(template) : null;

    if (!mapped || (!canManage && !mapped.active)) notFound();

    return { success: true, data: mapped };
  },
);

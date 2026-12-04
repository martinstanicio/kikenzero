"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import {
  type BosTemplateWithDetails,
  bosTemplateLatestInclude,
} from "@/modules/bos-template/types";
import { toBosTemplateWithDetails } from "@/modules/bos-template/util";

export const deactivateBosTemplate = async (
  id: number,
): Promise<ActionResponse<BosTemplateWithDetails>> => {
  if (!(await hasPermissions({ "bos-template": ["deactivate"] }))) forbidden();

  try {
    const user = await getCurrentUser();

    const result = await prisma.$transaction(
      async (tx): Promise<ActionResponse<BosTemplateWithDetails>> => {
        const existing = await tx.bosTemplate.findUnique({
          where: { id },
          include: bosTemplateLatestInclude,
        });

        const latestVersion = existing?.versions[0];

        if (!existing || !latestVersion) {
          return {
            success: false,
            data: { message: "Plantilla BOS no encontrada", errors: [] },
          };
        }

        if (!latestVersion.active) {
          return {
            success: false,
            data: { message: "La plantilla BOS ya se encuentra desactivada", errors: [] },
          };
        }

        await tx.bosTemplateVersion.create({
          data: {
            bosTemplateId: id,
            title: latestVersion.title,
            description: latestVersion.description,
            active: false,
            updatedAt: new Date(),
            updatedBy: Number(user.id),
            items: {
              create: latestVersion.items.map((item) => ({
                order: item.order,
                criticalBehavior: item.criticalBehavior,
              })),
            },
          },
        });

        const updated = await tx.bosTemplate.findUnique({
          where: { id },
          include: bosTemplateLatestInclude,
        });

        const mapped = updated ? toBosTemplateWithDetails(updated) : null;

        if (!mapped) {
          return {
            success: false,
            data: { message: "Error al desactivar la plantilla BOS", errors: [] },
          };
        }

        return { success: true, data: mapped };
      },
      { isolationLevel: "Serializable" },
    );

    if (!result.success) return result;

    revalidatePath("/bos");
    revalidatePath(`/bos/${result.data.code}`);

    return result;
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al desactivar la plantilla BOS",
        errors: [error],
      },
    };
  }
};

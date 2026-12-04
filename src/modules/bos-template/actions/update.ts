"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import {
  type BosTemplateForm,
  type BosTemplateWithDetails,
  bosTemplateFormSchema,
  bosTemplateLatestInclude,
} from "@/modules/bos-template/types";
import {
  BosTemplateRuleError,
  hasBosTemplateChanges,
  toBosTemplateWithDetails,
} from "@/modules/bos-template/util";

export const updateBosTemplate = async (
  id: number,
  data: BosTemplateForm,
): Promise<ActionResponse<BosTemplateWithDetails>> => {
  if (!(await hasPermissions({ "bos-template": ["update"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const validated = bosTemplateFormSchema.parse(data);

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
            data: {
              message: "No se puede modificar una plantilla BOS desactivada",
              errors: [],
            },
          };
        }

        if (!hasBosTemplateChanges(latestVersion, validated)) {
          const mapped = toBosTemplateWithDetails(existing);

          if (!mapped) throw new BosTemplateRuleError("Plantilla BOS no encontrada");

          return { success: true, data: mapped };
        }

        await tx.bosTemplateVersion.create({
          data: {
            bosTemplateId: id,
            title: validated.title,
            description: validated.description?.trim() || null,
            active: true,
            updatedAt: new Date(),
            updatedBy: Number(user.id),
            items: {
              create: validated.items.map((behavior, index) => ({
                order: index + 1,
                criticalBehavior: behavior,
              })),
            },
          },
        });

        const updated = await tx.bosTemplate.findUnique({
          where: { id },
          include: bosTemplateLatestInclude,
        });

        const mapped = updated ? toBosTemplateWithDetails(updated) : null;

        if (!mapped) throw new BosTemplateRuleError("Error al actualizar la plantilla BOS");

        return { success: true, data: mapped };
      },
      { isolationLevel: "Serializable" },
    );

    if (!result.success) return result;

    revalidatePath("/bos");
    revalidatePath(`/bos/${result.data.code}`);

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
        message:
          error instanceof BosTemplateRuleError
            ? error.message
            : "Error al actualizar la plantilla BOS",
        errors: error instanceof BosTemplateRuleError ? [] : [error],
      },
    };
  }
};

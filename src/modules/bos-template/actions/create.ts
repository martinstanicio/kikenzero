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
  generateBosTemplateCode,
  toBosTemplateWithDetails,
} from "@/modules/bos-template/util";

export const createBosTemplate = async (
  data: BosTemplateForm,
): Promise<ActionResponse<BosTemplateWithDetails>> => {
  if (!(await hasPermissions({ "bos-template": ["create"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const validated = bosTemplateFormSchema.parse(data);
    const now = new Date();

    const template = await prisma.$transaction(
      async (tx) => {
        const code = await generateBosTemplateCode(tx);

        return tx.bosTemplate.create({
          data: {
            code,
            versions: {
              create: {
                title: validated.title,
                description: validated.description?.trim() || null,
                active: true,
                updatedAt: now,
                updatedBy: Number(user.id),
                items: {
                  create: validated.items.map((behavior, index) => ({
                    order: index + 1,
                    criticalBehavior: behavior,
                  })),
                },
              },
            },
          },
          include: bosTemplateLatestInclude,
        });
      },
      { isolationLevel: "Serializable" },
    );

    const mapped = toBosTemplateWithDetails(template);

    if (!mapped) throw new BosTemplateRuleError("Error al crear la plantilla BOS");

    revalidatePath("/bos");

    return { success: true, data: mapped };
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
          error instanceof BosTemplateRuleError ? error.message : "Error al crear la plantilla BOS",
        errors: error instanceof BosTemplateRuleError ? [] : [error],
      },
    };
  }
};

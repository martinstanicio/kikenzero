"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import {
  type BosEvaluationForm,
  type BosEvaluationWithDetails,
  bosEvaluationFormSchema,
  bosEvaluationInclude,
} from "@/modules/bos-evaluation/types";
import {
  BosEvaluationRuleError,
  canAccessAllBosEvaluations,
  getSubordinateIds,
  toBosEvaluationWithDetails,
} from "@/modules/bos-evaluation/util";

export const createBosEvaluation = async (
  data: BosEvaluationForm,
): Promise<ActionResponse<BosEvaluationWithDetails>> => {
  if (!(await hasPermissions({ "bos-evaluation": ["create"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const evaluatorId = Number(user.id);
    const validated = bosEvaluationFormSchema.parse(data);

    if (validated.observedId === evaluatorId) {
      throw new BosEvaluationRuleError("No podés evaluarte a vos mismo");
    }

    const canAccessAll = await canAccessAllBosEvaluations();
    const subordinateIds = canAccessAll
      ? new Set<number>()
      : await getSubordinateIds(evaluatorId, { onlyActive: true });

    if (!canAccessAll && !subordinateIds.has(validated.observedId)) {
      throw new BosEvaluationRuleError(
        "Solo podés evaluar a empleados activos dentro de tu equipo de subordinados",
      );
    }

    const result = await prisma.$transaction(
      async (tx) => {
        const [observedEmployee, template, department] = await Promise.all([
          tx.employee.findUnique({
            where: { id: validated.observedId },
            select: { id: true, active: true },
          }),
          tx.bosTemplate.findUnique({
            where: { id: validated.bosTemplateId },
            include: {
              versions: {
                orderBy: LATEST_VERSION_ORDER_BY,
                take: 1,
                include: {
                  items: { select: { id: true } },
                },
              },
            },
          }),
          tx.department.findUnique({
            where: { id: validated.departmentId },
            include: {
              versions: {
                orderBy: LATEST_VERSION_ORDER_BY,
                take: 1,
                select: { active: true },
              },
            },
          }),
        ]);

        if (!observedEmployee || !observedEmployee.active) {
          throw new BosEvaluationRuleError("El empleado observado debe estar activo");
        }

        const latestTemplateVersion = template?.versions[0];

        if (!template || !latestTemplateVersion || !latestTemplateVersion.active) {
          throw new BosEvaluationRuleError("La plantilla BOS seleccionada no está activa");
        }

        const latestDepartmentVersion = department?.versions[0];

        if (!department || !latestDepartmentVersion || !latestDepartmentVersion.active) {
          throw new BosEvaluationRuleError("El departamento seleccionado no está activo");
        }

        const expectedItemIds = new Set(latestTemplateVersion.items.map((item) => item.id));
        const receivedItemIds = new Set(validated.responses.map((response) => response.bosItemId));

        if (
          expectedItemIds.size === 0 ||
          expectedItemIds.size !== receivedItemIds.size ||
          [...expectedItemIds].some((id) => !receivedItemIds.has(id))
        ) {
          throw new BosEvaluationRuleError(
            "Debés responder todas las conductas críticas de la plantilla vigente",
          );
        }

        const created = await tx.bosEvaluation.create({
          data: {
            bosTemplateId: template.id,
            bosTemplateVersionId: latestTemplateVersion.id,
            evaluatorId,
            observedId: validated.observedId,
            departmentId: validated.departmentId,
            evaluationDate: new Date(),
            comments: validated.comments?.trim() || null,
            responses: {
              create: validated.responses.map((response) => ({
                bosItemId: response.bosItemId,
                frequency: response.frequency,
              })),
            },
          },
          include: bosEvaluationInclude,
        });

        return {
          templateCode: template.code,
          evaluation: toBosEvaluationWithDetails(created),
        };
      },
      { isolationLevel: "Serializable" },
    );

    revalidatePath("/bos");
    revalidatePath(`/bos/${result.templateCode}`);
    revalidatePath("/acciones/nueva");

    return { success: true, data: result.evaluation };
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
          error instanceof BosEvaluationRuleError
            ? error.message
            : "Error al registrar la evaluación BOS",
        errors: error instanceof BosEvaluationRuleError ? [] : [error],
      },
    };
  }
};

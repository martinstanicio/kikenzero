"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import {
  type BosEvaluationFormData,
  type BosEvaluationListItem,
  type BosEvaluationWithDetails,
  bosEvaluationInclude,
} from "@/modules/bos-evaluation/types";
import {
  canAccessAllBosEvaluations,
  canReadBosEvaluation,
  getSubordinateIds,
  toBosEvaluationListItem,
  toBosEvaluationWithDetails,
} from "@/modules/bos-evaluation/util";
import { getBosTemplates } from "@/modules/bos-template/actions/read";
import { getDepartments } from "@/modules/department/actions/read";
import { getEmployees } from "@/modules/employee/actions/read";

export const getBosEvaluations = cache(
  async (filters?: {
    bosTemplateId?: number;
  }): Promise<ActionResponse<BosEvaluationListItem[]>> => {
    if (!(await hasPermissions({ "bos-evaluation": ["read"] }))) forbidden();

    try {
      const user = await getCurrentUser();
      const userId = Number(user.id);
      const canAccessAll = await canAccessAllBosEvaluations();
      const subordinateIds = canAccessAll ? new Set<number>() : await getSubordinateIds(userId);

      const evaluations = await prisma.bosEvaluation.findMany({
        where: filters?.bosTemplateId ? { bosTemplateId: filters.bosTemplateId } : undefined,
        include: bosEvaluationInclude,
        orderBy: [{ evaluationDate: "desc" }, { id: "desc" }],
      });

      const visible = evaluations.flatMap((evaluation) => {
        if (!canReadBosEvaluation(userId, canAccessAll, subordinateIds, evaluation)) {
          return [];
        }

        return [toBosEvaluationListItem(evaluation)];
      });

      return { success: true, data: visible };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener las evaluaciones BOS",
          errors: [error],
        },
      };
    }
  },
);

export const getBosEvaluation = cache(
  async (id: number): Promise<ActionResponse<BosEvaluationWithDetails>> => {
    if (!(await hasPermissions({ "bos-evaluation": ["read"] }))) forbidden();

    const user = await getCurrentUser();
    const userId = Number(user.id);
    const canAccessAll = await canAccessAllBosEvaluations();
    const subordinateIds = canAccessAll ? new Set<number>() : await getSubordinateIds(userId);

    let evaluation = null;

    try {
      evaluation = await prisma.bosEvaluation.findUnique({
        where: { id },
        include: bosEvaluationInclude,
      });
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener la evaluación BOS",
          errors: [error],
        },
      };
    }

    if (!evaluation || !canReadBosEvaluation(userId, canAccessAll, subordinateIds, evaluation)) {
      notFound();
    }

    return { success: true, data: toBosEvaluationWithDetails(evaluation) };
  },
);

export const getBosEvaluationFormData = cache(
  async (): Promise<ActionResponse<BosEvaluationFormData>> => {
    if (
      !(await hasPermissions({
        "bos-evaluation": ["create"],
        "bos-template": ["read"],
        department: ["read"],
        employee: ["read"],
      }))
    ) {
      forbidden();
    }

    const user = await getCurrentUser();
    const userId = Number(user.id);
    const canAccessAll = await canAccessAllBosEvaluations();

    const [templatesRes, departmentsRes, employeesRes, subordinateIds] = await Promise.all([
      getBosTemplates(),
      getDepartments(),
      getEmployees(),
      canAccessAll
        ? Promise.resolve(new Set<number>())
        : getSubordinateIds(userId, { onlyActive: true }),
    ]);

    if (!templatesRes.success) return templatesRes;
    if (!departmentsRes.success) return departmentsRes;
    if (!employeesRes.success) return employeesRes;

    const activeTemplates = templatesRes.data.filter((template) => template.active);
    const eligibleEmployees = employeesRes.data.filter((employee) => {
      if (!employee.active || employee.id === userId) return false;

      if (canAccessAll) return true;

      return subordinateIds.has(employee.id);
    });

    return {
      success: true,
      data: {
        templates: activeTemplates,
        departments: departmentsRes.data,
        employees: eligibleEmployees,
      },
    };
  },
);

import { z } from "zod";

import type { BosEvaluation as BosEvaluationModel, Prisma } from "@/generated/prisma/client";
import { LATEST_VERSION_INCLUDE } from "@/lib/util";
import type { BosTemplateListItem } from "@/modules/bos-template/types";
import type { Department } from "@/modules/department/types";
import type { EmployeeWithDetails } from "@/modules/employee/types";

export const bosEvaluationResponseSchema = z
  .object({
    bosItemId: z.number().int().positive(),
    frequency: z
      .number()
      .int("La frecuencia debe ser un número entero")
      .min(1, "La frecuencia mínima es 1")
      .max(5, "La frecuencia máxima es 5"),
  })
  .strict();

export const bosEvaluationFormSchema = z
  .object({
    bosTemplateId: z.number().int().positive("Debe seleccionar una plantilla BOS"),
    observedId: z.number().int().positive("Debe seleccionar un empleado observado"),
    departmentId: z.number().int().positive("Debe seleccionar un departamento"),
    comments: z.string().trim().nullable().optional(),
    responses: z
      .array(bosEvaluationResponseSchema)
      .min(1, "Debe responder al menos una conducta crítica")
      .refine(
        (items) => new Set(items.map((item) => item.bosItemId)).size === items.length,
        "No se permiten respuestas duplicadas para la misma conducta",
      ),
  })
  .strict();

export type BosEvaluationForm = z.infer<typeof bosEvaluationFormSchema>;

export const bosEvaluationInclude = {
  bosTemplate: { select: { id: true, code: true } },
  bosTemplateVersion: { select: { id: true, title: true, description: true, active: true } },
  evaluator: { include: { roles: true } },
  observed: { include: { roles: true } },
  department: { include: LATEST_VERSION_INCLUDE },
  responses: {
    include: {
      bosItem: { select: { id: true, order: true, criticalBehavior: true } },
    },
    orderBy: { bosItem: { order: "asc" as const } },
  },
  _count: {
    select: {
      actionVersions: true,
    },
  },
} satisfies Prisma.BosEvaluationInclude;

export type BosEvaluationPayload = Prisma.BosEvaluationGetPayload<{
  include: typeof bosEvaluationInclude;
}>;

export type BosEvaluationItemData = {
  id: number;
  bosItemId: number;
  order: number;
  criticalBehavior: string;
  frequency: number;
};

export type BosEvaluationListItem = BosEvaluationModel & {
  bosTemplateCode: string;
  bosTemplateTitle: string;
  bosTemplateDescription: string | null;
  evaluator: EmployeeWithDetails;
  observed: EmployeeWithDetails;
  department: Department;
  responses: BosEvaluationItemData[];
  actionVersionsCount: number;
};

export type BosEvaluationWithDetails = BosEvaluationListItem;

export type BosEvaluationFormData = {
  templates: BosTemplateListItem[];
  departments: Department[];
  employees: EmployeeWithDetails[];
};

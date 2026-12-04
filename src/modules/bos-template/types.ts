import { z } from "zod";

import type {
  BosTemplateItem as BosTemplateItemModel,
  BosTemplate as BosTemplateModel,
  BosTemplateVersion as BosTemplateVersionModel,
  Prisma,
} from "@/generated/prisma/client";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { EmployeeWithDetails } from "@/modules/employee/types";

export const bosTemplateFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "El título es obligatorio")
      .max(255, "El título no puede superar los 255 caracteres"),
    description: z.string().trim().nullable().optional(),
    items: z
      .array(
        z
          .string()
          .trim()
          .min(1, "La conducta crítica no puede estar vacía")
          .max(500, "La conducta crítica no puede superar los 500 caracteres"),
      )
      .min(1, "Debe definir al menos una conducta crítica"),
  })
  .strict();

export type BosTemplateForm = z.infer<typeof bosTemplateFormSchema>;

export const bosTemplateVersionInclude = {
  updater: { include: { roles: true } },
  items: { orderBy: { order: "asc" as const } },
} satisfies Prisma.BosTemplateVersionInclude;

export const bosTemplateLatestInclude = {
  versions: {
    orderBy: LATEST_VERSION_ORDER_BY,
    take: 1,
    include: bosTemplateVersionInclude,
  },
  _count: {
    select: {
      evaluations: true,
    },
  },
} satisfies Prisma.BosTemplateInclude;

export const bosTemplateHistoryInclude = {
  versions: {
    orderBy: LATEST_VERSION_ORDER_BY,
    include: bosTemplateVersionInclude,
  },
} satisfies Prisma.BosTemplateInclude;

export type BosTemplatePayload = Prisma.BosTemplateGetPayload<{
  include: typeof bosTemplateLatestInclude;
}>;

export type BosTemplateVersionPayload = Prisma.BosTemplateVersionGetPayload<{
  include: typeof bosTemplateVersionInclude;
}>;

export type BosTemplateItem = BosTemplateItemModel;

export type BosTemplateVersion = BosTemplateVersionModel & {
  updater: EmployeeWithDetails;
  items: BosTemplateItem[];
};

export type BosTemplateListItem = BosTemplateModel &
  Omit<BosTemplateVersionModel, "id" | "bosTemplateId"> & {
    versionId: number;
    updater: EmployeeWithDetails;
    items: BosTemplateItem[];
    evaluationsCount: number;
  };

export type BosTemplateWithDetails = BosTemplateListItem;

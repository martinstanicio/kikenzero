import { z } from "zod";

import type {
  EmploymentType as EmploymentTypeModel,
  EmploymentTypeVersion as EmploymentTypeVersionModel,
  Prisma,
} from "@/generated/prisma/client";

export type EmploymentType = EmploymentTypeModel &
  Omit<
    EmploymentTypeVersionModel,
    "id" | "employmentTypeId" | "active" | "updatedAt" | "updatedBy"
  >;

export type EmploymentTypeVersion = Prisma.EmploymentTypeVersionGetPayload<{
  include: {
    updater: true;
  };
}>;

export const employmentTypeFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es requerido")
    .max(255, "El nombre no puede superar los 255 caracteres"),
});

export type EmploymentTypeForm = z.infer<typeof employmentTypeFormSchema>;

export type EmploymentTypeWithCount = EmploymentType & {
  active: boolean;
  _count: { incidents: number };
};

import { z } from "zod";

import type {
  Department as DepartmentModel,
  DepartmentVersion as DepartmentVersionModel,
  Prisma,
} from "@/generated/prisma/client";

export type Department = DepartmentModel &
  Omit<DepartmentVersionModel, "id" | "departmentId" | "active" | "updatedAt" | "updatedBy">;

export type DepartmentVersion = Prisma.DepartmentVersionGetPayload<{
  include: {
    updater: true;
  };
}>;

export const departmentFormSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, "El código es requerido")
    .max(50, "El código no puede superar los 50 caracteres"),
  name: z
    .string()
    .trim()
    .min(1, "El nombre es requerido")
    .max(255, "El nombre no puede superar los 255 caracteres"),
});

export type DepartmentForm = z.infer<typeof departmentFormSchema>;

export type DepartmentWithCount = Department & {
  active: boolean;
  _count: { incidents: number; quickObservations: number };
};

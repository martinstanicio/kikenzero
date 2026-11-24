import { z } from "zod";

import type { Department } from "@/generated/prisma/client";

export type { Department };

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
  _count: {
    incidents: number;
    quickObservations: number;
  };
};

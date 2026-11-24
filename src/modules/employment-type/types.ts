import { z } from "zod";

import type { EmploymentType } from "@/generated/prisma/client";

export type { EmploymentType };

export const employmentTypeFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es requerido")
    .max(255, "El nombre no puede superar los 255 caracteres"),
});

export type EmploymentTypeForm = z.infer<typeof employmentTypeFormSchema>;

export type EmploymentTypeWithCount = EmploymentType & {
  _count: {
    incidents: number;
  };
};

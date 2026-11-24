import { z } from "zod";

import type { JobType } from "@/generated/prisma/client";

export type { JobType };

export const jobTypeFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es requerido")
    .max(255, "El nombre no puede superar los 255 caracteres"),
});

export type JobTypeForm = z.infer<typeof jobTypeFormSchema>;

export type JobTypeWithCount = JobType & {
  _count: {
    incidents: number;
  };
};

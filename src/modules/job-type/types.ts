import { z } from "zod";

import type {
  JobType as JobTypeModel,
  JobTypeVersion as JobTypeVersionModel,
  Prisma,
} from "@/generated/prisma/client";

export type JobType = JobTypeModel &
  Omit<JobTypeVersionModel, "id" | "jobTypeId" | "active" | "updatedAt" | "updatedBy">;

export type JobTypeVersion = Prisma.JobTypeVersionGetPayload<{
  include: {
    updater: true;
  };
}>;

export const jobTypeFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es requerido")
    .max(255, "El nombre no puede superar los 255 caracteres"),
});

export type JobTypeForm = z.infer<typeof jobTypeFormSchema>;

export type JobTypeWithCount = JobType & {
  active: boolean;
  _count: { incidents: number };
};

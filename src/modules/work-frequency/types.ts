import { z } from "zod";

import type {
  Prisma,
  WorkFrequency as WorkFrequencyModel,
  WorkFrequencyVersion as WorkFrequencyVersionModel,
} from "@/generated/prisma/client";

export type WorkFrequency = WorkFrequencyModel &
  Omit<WorkFrequencyVersionModel, "id" | "workFrequencyId" | "active" | "updatedAt" | "updatedBy">;

export type WorkFrequencyVersion = Prisma.WorkFrequencyVersionGetPayload<{
  include: {
    updater: true;
  };
}>;

export const workFrequencyFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es requerido")
    .max(255, "El nombre no puede superar los 255 caracteres"),
});

export type WorkFrequencyForm = z.infer<typeof workFrequencyFormSchema>;

export type WorkFrequencyWithCount = WorkFrequency & {
  active: boolean;
  _count: { incidents: number };
};

import { z } from "zod";

import type { WorkFrequency } from "@/generated/prisma/client";

export type { WorkFrequency };

export const workFrequencyFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es requerido")
    .max(255, "El nombre no puede superar los 255 caracteres"),
});

export type WorkFrequencyForm = z.infer<typeof workFrequencyFormSchema>;

export type WorkFrequencyWithCount = WorkFrequency & {
  _count: {
    incidents: number;
  };
};

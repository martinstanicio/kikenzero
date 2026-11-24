import { z } from "zod";

import type { Classification } from "@/generated/prisma/client";

export type { Classification };

export const classificationFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es requerido")
    .max(255, "El nombre no puede superar los 255 caracteres"),
});

export type ClassificationForm = z.infer<typeof classificationFormSchema>;

export type ClassificationWithCount = Classification & {
  _count: {
    incidents: number;
  };
};

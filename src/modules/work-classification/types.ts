import { z } from "zod";

import type { WorkClassification } from "@/generated/prisma/client";

export type { WorkClassification };

export const workClassificationFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es requerido")
    .max(255, "El nombre no puede superar los 255 caracteres"),
});

export type WorkClassificationForm = z.infer<typeof workClassificationFormSchema>;

export type WorkClassificationWithCount = WorkClassification & {
  _count: {
    incidents: number;
  };
};

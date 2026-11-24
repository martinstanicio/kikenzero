import { z } from "zod";

import type { InjuryConsequence } from "@/generated/prisma/client";

export type { InjuryConsequence };

export const injuryConsequenceFormSchema = z.object({
  description: z
    .string()
    .trim()
    .min(1, "La descripción es requerida")
    .max(255, "La descripción no puede superar los 255 caracteres"),
});

export type InjuryConsequenceForm = z.infer<typeof injuryConsequenceFormSchema>;

export type InjuryConsequenceWithCount = InjuryConsequence & {
  _count: {
    risks: number;
  };
};

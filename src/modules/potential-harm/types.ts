import { z } from "zod";

import type { PotentialHarm } from "@/generated/prisma/client";

export type { PotentialHarm };

export const potentialHarmFormSchema = z.object({
  description: z
    .string()
    .trim()
    .min(1, "La descripción es requerida")
    .max(255, "La descripción no puede superar los 255 caracteres"),
});

export type PotentialHarmForm = z.infer<typeof potentialHarmFormSchema>;

export type PotentialHarmWithCount = PotentialHarm & {
  _count: {
    quickObservations: number;
    risks: number;
  };
};

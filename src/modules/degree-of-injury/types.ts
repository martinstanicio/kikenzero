import { z } from "zod";

import type { DegreeOfInjury } from "@/generated/prisma/client";

export type { DegreeOfInjury };

export const degreeOfInjuryFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es requerido")
    .max(255, "El nombre no puede superar los 255 caracteres"),
});

export type DegreeOfInjuryForm = z.infer<typeof degreeOfInjuryFormSchema>;

export type DegreeOfInjuryWithCount = DegreeOfInjury & {
  _count: {
    incidents: number;
  };
};

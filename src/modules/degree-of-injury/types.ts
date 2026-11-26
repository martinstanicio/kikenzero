import { z } from "zod";

import type {
  DegreeOfInjury as DegreeOfInjuryModel,
  DegreeOfInjuryVersion as DegreeOfInjuryVersionModel,
  Prisma,
} from "@/generated/prisma/client";

export type DegreeOfInjury = DegreeOfInjuryModel &
  Omit<
    DegreeOfInjuryVersionModel,
    "id" | "degreeOfInjuryId" | "active" | "updatedAt" | "updatedBy"
  >;

export type DegreeOfInjuryVersion = Prisma.DegreeOfInjuryVersionGetPayload<{
  include: {
    updater: true;
  };
}>;

export const degreeOfInjuryFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es requerido")
    .max(255, "El nombre no puede superar los 255 caracteres"),
});

export type DegreeOfInjuryForm = z.infer<typeof degreeOfInjuryFormSchema>;

export type DegreeOfInjuryWithCount = DegreeOfInjury & {
  active: boolean;
  _count: { incidents: number };
};

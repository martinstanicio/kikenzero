import { z } from "zod";

import type {
  InjuryConsequence as InjuryConsequenceModel,
  InjuryConsequenceVersion as InjuryConsequenceVersionModel,
  Prisma,
} from "@/generated/prisma/client";

export type InjuryConsequence = InjuryConsequenceModel &
  Omit<
    InjuryConsequenceVersionModel,
    "id" | "injuryConsequenceId" | "active" | "updatedAt" | "updatedBy"
  >;

export type InjuryConsequenceVersion = Prisma.InjuryConsequenceVersionGetPayload<{
  include: {
    updater: true;
  };
}>;

export const injuryConsequenceFormSchema = z.object({
  description: z
    .string()
    .trim()
    .min(1, "La descripción es requerida")
    .max(255, "La descripción no puede superar los 255 caracteres"),
});

export type InjuryConsequenceForm = z.infer<typeof injuryConsequenceFormSchema>;

export type InjuryConsequenceWithCount = InjuryConsequence & {
  active: boolean;
  _count: { risks: number };
};

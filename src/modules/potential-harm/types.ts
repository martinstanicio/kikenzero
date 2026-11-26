import { z } from "zod";

import type {
  PotentialHarm as PotentialHarmModel,
  PotentialHarmVersion as PotentialHarmVersionModel,
  Prisma,
} from "@/generated/prisma/client";

export type PotentialHarm = PotentialHarmModel &
  Omit<PotentialHarmVersionModel, "id" | "potentialHarmId" | "active" | "updatedAt" | "updatedBy">;

export type PotentialHarmVersion = Prisma.PotentialHarmVersionGetPayload<{
  include: {
    updater: true;
  };
}>;

export const potentialHarmFormSchema = z.object({
  description: z
    .string()
    .trim()
    .min(1, "La descripción es requerida")
    .max(255, "La descripción no puede superar los 255 caracteres"),
});

export type PotentialHarmForm = z.infer<typeof potentialHarmFormSchema>;

export type PotentialHarmWithCount = PotentialHarm & {
  active: boolean;
  _count: { quickObservations: number; risks: number };
};

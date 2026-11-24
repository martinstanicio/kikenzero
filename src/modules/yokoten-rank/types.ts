import { z } from "zod";

import type { YokotenRank } from "@/generated/prisma/client";

export type { YokotenRank };

export const yokotenRankFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es requerido")
    .max(255, "El nombre no puede superar los 255 caracteres"),
});

export type YokotenRankForm = z.infer<typeof yokotenRankFormSchema>;

export type YokotenRankWithCount = YokotenRank & {
  _count: {
    incidents: number;
  };
};

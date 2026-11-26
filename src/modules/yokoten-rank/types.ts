import { z } from "zod";

import type {
  Prisma,
  YokotenRank as YokotenRankModel,
  YokotenRankVersion as YokotenRankVersionModel,
} from "@/generated/prisma/client";

export type YokotenRank = YokotenRankModel &
  Omit<YokotenRankVersionModel, "id" | "yokotenRankId" | "active" | "updatedAt" | "updatedBy">;

export type YokotenRankVersion = Prisma.YokotenRankVersionGetPayload<{
  include: {
    updater: true;
  };
}>;

export const yokotenRankFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es requerido")
    .max(255, "El nombre no puede superar los 255 caracteres"),
});

export type YokotenRankForm = z.infer<typeof yokotenRankFormSchema>;

export type YokotenRankWithCount = YokotenRank & {
  active: boolean;
  _count: { incidents: number };
};

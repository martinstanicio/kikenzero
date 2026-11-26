import { z } from "zod";

import type {
  Prisma,
  ShopAxis as ShopAxisModel,
  ShopAxisVersion as ShopAxisVersionModel,
} from "@/generated/prisma/client";

export type ShopAxis = ShopAxisModel &
  Omit<ShopAxisVersionModel, "id" | "shopAxisId" | "active" | "updatedAt" | "updatedBy">;

export type ShopAxisVersion = Prisma.ShopAxisVersionGetPayload<{
  include: {
    updater: true;
  };
}>;

export const shopAxisFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es requerido")
    .max(255, "El nombre no puede superar los 255 caracteres"),
});

export type ShopAxisForm = z.infer<typeof shopAxisFormSchema>;

export type ShopAxisWithCount = ShopAxis & {
  active: boolean;
  _count: { incidents: number };
};

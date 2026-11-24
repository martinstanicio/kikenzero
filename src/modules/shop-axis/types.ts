import { z } from "zod";

import type { ShopAxis } from "@/generated/prisma/client";

export type { ShopAxis };

export const shopAxisFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es requerido")
    .max(255, "El nombre no puede superar los 255 caracteres"),
});

export type ShopAxisForm = z.infer<typeof shopAxisFormSchema>;

export type ShopAxisWithCount = ShopAxis & {
  _count: {
    incidents: number;
  };
};

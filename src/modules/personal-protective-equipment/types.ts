import { z } from "zod";

import type { PersonalProtectiveEquipment } from "@/generated/prisma/client";

export type { PersonalProtectiveEquipment };

export const personalProtectiveEquipmentFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es requerido")
    .max(255, "El nombre no puede superar los 255 caracteres"),
});

export type PersonalProtectiveEquipmentForm = z.infer<typeof personalProtectiveEquipmentFormSchema>;

export type PersonalProtectiveEquipmentWithCount = PersonalProtectiveEquipment & {
  _count: {
    risks: number;
  };
};

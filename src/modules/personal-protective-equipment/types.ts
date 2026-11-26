import { z } from "zod";

import type {
  PersonalProtectiveEquipment as PersonalProtectiveEquipmentModel,
  PersonalProtectiveEquipmentVersion as PersonalProtectiveEquipmentVersionModel,
  Prisma,
} from "@/generated/prisma/client";

export type PersonalProtectiveEquipment = PersonalProtectiveEquipmentModel &
  Omit<
    PersonalProtectiveEquipmentVersionModel,
    "id" | "personalProtectiveEquipmentId" | "active" | "updatedAt" | "updatedBy"
  >;

export type PersonalProtectiveEquipmentVersion =
  Prisma.PersonalProtectiveEquipmentVersionGetPayload<{
    include: {
      updater: true;
    };
  }>;

export const personalProtectiveEquipmentFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es requerido")
    .max(255, "El nombre no puede superar los 255 caracteres"),
});

export type PersonalProtectiveEquipmentForm = z.infer<typeof personalProtectiveEquipmentFormSchema>;

export type PersonalProtectiveEquipmentWithCount = PersonalProtectiveEquipment & {
  active: boolean;
  _count: { risks: number };
};

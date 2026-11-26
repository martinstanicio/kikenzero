import { z } from "zod";

import type {
  Classification as ClassificationModel,
  ClassificationVersion as ClassificationVersionModel,
  Prisma,
} from "@/generated/prisma/client";

export type Classification = ClassificationModel &
  Omit<
    ClassificationVersionModel,
    "id" | "classificationId" | "active" | "updatedAt" | "updatedBy"
  >;

export type ClassificationVersion = Prisma.ClassificationVersionGetPayload<{
  include: {
    updater: true;
  };
}>;

export const classificationFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es requerido")
    .max(255, "El nombre no puede superar los 255 caracteres"),
});

export type ClassificationForm = z.infer<typeof classificationFormSchema>;

export type ClassificationWithCount = Classification & {
  active: boolean;
  _count: { incidents: number };
};

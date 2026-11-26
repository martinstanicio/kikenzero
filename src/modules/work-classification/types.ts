import { z } from "zod";

import type {
  Prisma,
  WorkClassification as WorkClassificationModel,
  WorkClassificationVersion as WorkClassificationVersionModel,
} from "@/generated/prisma/client";

export type WorkClassification = WorkClassificationModel &
  Omit<
    WorkClassificationVersionModel,
    "id" | "workClassificationId" | "active" | "updatedAt" | "updatedBy"
  >;

export type WorkClassificationVersion = Prisma.WorkClassificationVersionGetPayload<{
  include: {
    updater: true;
  };
}>;

export const workClassificationFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es requerido")
    .max(255, "El nombre no puede superar los 255 caracteres"),
});

export type WorkClassificationForm = z.infer<typeof workClassificationFormSchema>;

export type WorkClassificationWithCount = WorkClassification & {
  active: boolean;
  _count: { incidents: number };
};

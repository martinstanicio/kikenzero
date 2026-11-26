import { z } from "zod";

import type {
  OperationProcedure as OperationProcedureModel,
  OperationProcedureVersion as OperationProcedureVersionModel,
  Prisma,
} from "@/generated/prisma/client";

export type OperationProcedure = OperationProcedureModel &
  Omit<
    OperationProcedureVersionModel,
    "id" | "operationProcedureId" | "active" | "updatedAt" | "updatedBy"
  >;

export type OperationProcedureVersion = Prisma.OperationProcedureVersionGetPayload<{
  include: {
    updater: true;
  };
}>;

export const operationProcedureFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es requerido")
    .max(255, "El nombre no puede superar los 255 caracteres"),
});

export type OperationProcedureForm = z.infer<typeof operationProcedureFormSchema>;

export type OperationProcedureWithCount = OperationProcedure & {
  active: boolean;
  _count: { incidents: number };
};

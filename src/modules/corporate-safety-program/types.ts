import { z } from "zod";

import type { CorporateSafetyProgram } from "@/generated/prisma/client";

export type { CorporateSafetyProgram };

export const corporateSafetyProgramFormSchema = z.object({
  code: z.coerce
    .number({ message: "El código debe ser un número entero" })
    .int("El código debe ser un número entero")
    .positive("El código debe ser mayor a 0"),
  name: z
    .string()
    .trim()
    .min(1, "El nombre es requerido")
    .max(255, "El nombre no puede superar los 255 caracteres"),
});

export type CorporateSafetyProgramForm = {
  code: number | string;
  name: string;
};

export type CorporateSafetyProgramWithCount = CorporateSafetyProgram & {
  _count: {
    hazards: number;
  };
};

import { z } from "zod";

import type { ExternalPerson } from "@/generated/prisma/client";

export type { ExternalPerson };

const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .optional()
    .transform((val) => (val && val.length > 0 ? val : null));

export const externalPersonFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es requerido")
    .max(255, "El nombre no puede superar los 255 caracteres"),
  phone: optionalText(50, "El teléfono no puede superar los 50 caracteres"),
  email: z
    .string()
    .trim()
    .max(255, "El correo electrónico no puede superar los 255 caracteres")
    .refine((val) => val === "" || z.email().safeParse(val).success, {
      message: "El correo electrónico no es válido",
    })
    .optional()
    .transform((val) => (val && val.length > 0 ? val : null)),
  notes: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val && val.length > 0 ? val : null)),
});

export type ExternalPersonForm = z.input<typeof externalPersonFormSchema>;

export type ExternalPersonWithCount = ExternalPerson & {
  _count: {
    involvedIncidents: number;
    witnessIncidents: number;
  };
};

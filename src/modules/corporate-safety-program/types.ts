import z from "zod";

export const corporateSafetyProgramFormSchema = z.object({
  code: z.coerce
    .number()
    .int("El código debe ser un número entero")
    .positive("El código debe ser positivo"),
  name: z
    .string()
    .trim()
    .min(1, "El nombre es obligatorio")
    .max(255, "El nombre no puede superar los 255 caracteres"),
});

export type CorporateSafetyProgramForm = z.infer<typeof corporateSafetyProgramFormSchema>;

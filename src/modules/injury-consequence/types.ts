import z from "zod";

export const injuryConsequenceFormSchema = z.object({
  description: z
    .string()
    .trim()
    .min(1, "La descripción es obligatoria")
    .max(255, "La descripción no puede superar los 255 caracteres"),
});

export type InjuryConsequenceForm = z.infer<typeof injuryConsequenceFormSchema>;

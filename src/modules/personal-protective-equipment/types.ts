import z from "zod";

export const personalProtectiveEquipmentFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es obligatorio")
    .max(255, "El nombre no puede superar los 255 caracteres"),
});

export type personalProtectiveEquipmentForm = z.infer<typeof personalProtectiveEquipmentFormSchema>;

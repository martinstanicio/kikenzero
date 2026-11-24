import z from "zod";

import type { Prisma } from "@/generated/prisma/client";

export const QUICK_OBSERVATION_STATUSES = ["pendiente", "aprobado", "rechazado"] as const;

export type QuickObservationStatus = (typeof QUICK_OBSERVATION_STATUSES)[number];

export const quickObservationFormSchema = z.object({
  departmentId: z.coerce.number().int().positive("El departamento es obligatorio"),
  area: z.string().trim().min(1, "El área es obligatoria"),
  potentialHarmsIds: z
    .array(z.coerce.number().int().positive())
    .min(1, "Debe seleccionar al menos un daño potencial"),
  description: z.string().trim().min(1, "La descripción es obligatoria"),
});

export type QuickObservationForm = z.infer<typeof quickObservationFormSchema>;

export type {
  Department,
  Employee,
  PotentialHarm,
  QuickObservation,
} from "@/generated/prisma/client";

export type QuickObservationWithDetails = Prisma.QuickObservationGetPayload<{
  include: {
    creator: { include: { roles: true } };
    department: true;
    potentialHarms: true;
    reviewer: { include: { roles: true } };
    deleter: { include: { roles: true } };
  };
}>;

import z from "zod";

import type { Prisma } from "@/generated/prisma/client";

export const QUICK_OBSERVATION_STATUSES = ["pendiente", "aprobado", "rechazado"] as const;

export type QuickObservationStatus = (typeof QUICK_OBSERVATION_STATUSES)[number];

export const quickObservationFormSchema = z.object({
  departmentId: z.coerce.number().int().positive("El departamento es obligatorio"),
  specificArea: z.string().trim().min(1, "El área específica es obligatoria"),
  potentialHarmId: z.coerce.number().int().positive("El daño potencial es obligatorio"),
  description: z.string().trim().min(1, "La descripción es obligatoria"),
});

export type QuickObservationForm = z.infer<typeof quickObservationFormSchema>;

export type {
  Department,
  Employee,
  PotentialHarm,
  QuickObservation,
} from "@/generated/prisma/client";

export type QuickObservationWithReporterPotentialHarm = Prisma.QuickObservationGetPayload<{
  include: {
    reporter: true;
    department: true;
    potentialHarm: true;
    reviewer: true;
    deleter: true;
  };
}>;

export type QuickObservationWithDetails = Prisma.QuickObservationGetPayload<{
  include: {
    reporter: true;
    department: true;
    potentialHarm: true;
    reviewer: true;
    deleter: true;
  };
}>;

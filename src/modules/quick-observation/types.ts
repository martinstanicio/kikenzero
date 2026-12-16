import z from "zod";

import type { Prisma } from "@/generated/prisma/client";
import type { Department } from "@/modules/department/types";
import type { PotentialHarm } from "@/modules/potential-harm/types";

export const QUICK_OBSERVATION_STATUSES = ["pendiente", "aprobado", "rechazado"] as const;

export type QuickObservationStatus = (typeof QUICK_OBSERVATION_STATUSES)[number];

export const quickObservationFormSchema = z
  .object({
    departmentId: z.coerce.number().int().positive("El departamento es obligatorio").optional(),
    newDepartment: z.string().trim().min(1).max(255).optional(),
    area: z.string().trim().min(1, "El área es obligatoria"),
    potentialHarmsIds: z
      .array(z.coerce.number().int().positive())
      .min(1, "Debe seleccionar al menos un daño potencial"),
    description: z.string().trim().min(1, "La descripción es obligatoria"),
    attachmentsIds: z.array(z.coerce.number().int().positive()).default([]),
  })
  .refine((data) => data.departmentId !== undefined || Boolean(data.newDepartment), {
    message: "El departamento es obligatorio",
    path: ["departmentId"],
  });

export type QuickObservationForm = z.infer<typeof quickObservationFormSchema>;

export type { Employee, QuickObservation } from "@/generated/prisma/client";
export type { Department, PotentialHarm };

export type QuickObservationWithDetails = Prisma.QuickObservationGetPayload<{
  include: {
    creator: { include: { roles: true } };
    reviewer: { include: { roles: true } };
    deleter: { include: { roles: true } };
    attachments: true;
  };
}> & {
  department: Department;
  potentialHarms: PotentialHarm[];
};

export type QuickObservationFormData = {
  canCreateDepartment: boolean;
  departments: Department[];
  potentialHarms: PotentialHarm[];
};

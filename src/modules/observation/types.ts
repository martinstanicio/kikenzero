import z from "zod";

import type { Department, Employee, PotentialHarm } from "@/generated/prisma/client";

export const observationFormSchema = z.object({
  departmentId: z.coerce.number().int().positive("El departamento es obligatorio"),
  specificArea: z.string().trim().min(1, "El área específica es obligatoria"),
  potentialHarmId: z.coerce.number().int().positive("El daño potencial es obligatorio"),
  description: z.string().trim().min(1, "La descripción es obligatoria"),
});

export type ObservationForm = z.infer<typeof observationFormSchema>;

export type { Department, PotentialHarm } from "@/generated/prisma/client";

export type Observation = {
  id: number;
  code: string;
  reporterId: number;
  departmentId: number;
  specificArea: string;
  potentialHarmId: number;
  description: string;
  createdAt: Date;
  updatedAt: Date;
};

export type ObservationWithDetails = Observation & {
  reporter: Employee;
  department: Department;
  potentialHarm: PotentialHarm;
};

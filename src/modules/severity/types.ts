import { z } from "zod";

import type { Incident, Severity } from "@/generated/prisma/client";

export type { Severity };

export const severityFormSchema = z.object({
  code: z
    .string()
    .min(1, "El código es requerido")
    .max(10, "El código no puede superar los 10 caracteres"),
  name: z
    .string()
    .min(1, "El nombre es requerido")
    .max(255, "El nombre no puede superar los 255 caracteres"),
  color: z
    .string()
    .min(1, "El color es requerido")
    .max(50, "El color no puede superar los 50 caracteres"),
  isActive: z.boolean(),
});

export type SeverityForm = z.infer<typeof severityFormSchema>;

export type SeverityWithCount = Severity & {
  _count: {
    incidents: number;
  };
};

export type SeverityWithLatestIncident = Severity & {
  incidents: Pick<Incident, "id" | "title" | "incidentDateTime">[];
};

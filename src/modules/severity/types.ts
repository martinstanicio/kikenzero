import { z } from "zod";

import type {
  Incident,
  Prisma,
  Severity as SeverityModel,
  SeverityVersion as SeverityVersionModel,
} from "@/generated/prisma/client";

export type Severity = SeverityModel &
  Omit<SeverityVersionModel, "id" | "severityId" | "active" | "updatedAt" | "updatedBy">;

export type SeverityVersion = Prisma.SeverityVersionGetPayload<{
  include: {
    updater: true;
  };
}>;

export const severityFormSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, "El código es requerido")
    .max(10, "El código no puede superar los 10 caracteres"),
  name: z
    .string()
    .trim()
    .min(1, "El nombre es requerido")
    .max(255, "El nombre no puede superar los 255 caracteres"),
  color: z
    .string()
    .trim()
    .min(1, "El color es requerido")
    .max(50, "El color no puede superar los 50 caracteres"),
});

export type SeverityForm = z.infer<typeof severityFormSchema>;

export type SeverityWithCount = Severity & {
  active: boolean;
  _count: {
    incidents: number;
  };
};

export type SeverityWithLatestIncident = Severity & {
  incidents: Pick<Incident, "id" | "title" | "incidentDateTime">[];
};

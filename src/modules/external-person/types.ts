import { z } from "zod";

import type { IncidentItemData } from "@/components/incident/incident-item";
import type {
  ExternalPerson as ExternalPersonModel,
  ExternalPersonVersion as ExternalPersonVersionModel,
  Prisma,
} from "@/generated/prisma/client";

export type ExternalPerson = ExternalPersonModel &
  Omit<
    ExternalPersonVersionModel,
    "id" | "externalPersonId" | "active" | "updatedAt" | "updatedBy"
  >;

export type ExternalPersonVersion = Prisma.ExternalPersonVersionGetPayload<{
  include: {
    updater: true;
  };
}>;

export const externalPersonFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es requerido")
    .max(255, "El nombre no puede superar los 255 caracteres"),
  phone: z.string().trim().optional(),
  email: z.email().optional(),
  notes: z.string().trim().optional(),
});

export type ExternalPersonForm = z.input<typeof externalPersonFormSchema>;

export type ExternalPersonWithCount = ExternalPerson & {
  _count: {
    involvedIncidents: number;
    witnessIncidents: number;
  };
};

export type ExternalPersonParticipation = {
  involvedIncidents: IncidentItemData[];
  witnessIncidents: IncidentItemData[];
};

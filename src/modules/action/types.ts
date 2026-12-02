import { z } from "zod";

import type { Prisma } from "@/generated/prisma/client";

const idsSchema = z
  .array(z.number().int().positive())
  .refine((ids) => new Set(ids).size === ids.length, "No se permiten identificadores duplicados");

export const actionStates = ["abierta", "en_revision", "rechazada", "aprobada"] as const;

export type ActionStatus = (typeof actionStates)[number];

export const actionReadInclude = {
  versions: {
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    include: {
      updater: { include: { roles: true } },
      responsibles: { include: { roles: true } },
      incidents: {
        include: {
          versions: {
            orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
            take: 1,
            select: {
              id: true,
              title: true,
              description: true,
              active: true,
              involvedEmployees: { select: { id: true, email: true, image: true, name: true } },
              involvedExternalPeople: { select: { id: true } },
            },
          },
        },
      },
      quickObservations: {
        include: {
          creator: { include: { roles: true } },
        },
      },
      attachments: true,
    },
  },
  states: {
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    include: {
      updater: { include: { roles: true } },
      attachments: true,
    },
  },
} satisfies Prisma.ActionInclude;

export const actionListInclude = {
  versions: { ...actionReadInclude.versions, take: 1 },
  states: { ...actionReadInclude.states, take: 1 },
} satisfies Prisma.ActionInclude;

export type ActionWithDetails = Prisma.ActionGetPayload<{
  include: typeof actionReadInclude;
}>;

export type ActionListItem = Prisma.ActionGetPayload<{
  include: typeof actionListInclude;
}>;

export const createActionSchema = z
  .object({
    description: z.string().trim().min(1, "La descripción es obligatoria"),
    responsibleIds: idsSchema.min(1, "Debe asignar al menos un responsable"),
    incidentIds: idsSchema,
    quickObservationIds: idsSchema,
    attachmentIds: idsSchema,
  })
  .strict()
  .refine(
    ({ incidentIds, quickObservationIds }) =>
      incidentIds.length > 0 || quickObservationIds.length > 0,
    "Debe vincular al menos un evento de origen",
  );

export type CreateActionInput = z.infer<typeof createActionSchema>;

export const updateActionSchema = z
  .object({
    description: z.string().trim().min(1, "La descripción es obligatoria").optional(),
    responsibleIds: idsSchema.min(1, "Debe asignar al menos un responsable").optional(),
    incidentIds: idsSchema.optional(),
    quickObservationIds: idsSchema.optional(),
    attachmentIds: idsSchema.optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, "Debe indicar al menos un campo para modificar");

export type UpdateActionInput = z.infer<typeof updateActionSchema>;

export const actionTransitionSchema = z
  .object({
    notes: z.string().trim().nullable().optional(),
    attachmentIds: idsSchema.optional(),
  })
  .strict();

export type ActionTransitionInput = z.infer<typeof actionTransitionSchema>;

export const actionReviewSchema = z
  .object({
    state: z.enum(["aprobada", "rechazada"]),
    notes: z.string().trim().nullable().optional(),
    attachmentIds: idsSchema.optional(),
  })
  .strict();

export type ActionReviewInput = z.infer<typeof actionReviewSchema>;

export type ActionListFilters = {
  state?: ActionStatus;
  assignedToMe?: boolean;
  search?: string;
};

export const actionListFiltersSchema = z
  .object({
    state: z.enum(actionStates).optional(),
    assignedToMe: z.boolean().optional(),
    search: z.string().trim().max(255).optional(),
  })
  .strict();

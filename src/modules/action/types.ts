import { z } from "zod";

import type {
  Action as ActionModel,
  ActionVersion as ActionVersionModel,
  Prisma,
} from "@/generated/prisma/client";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import { toBusinessDateKey } from "@/modules/action/presentation";
import type { EmployeeWithDetails } from "@/modules/employee/types";
import type { File } from "@/modules/file/types";

const idsSchema = z
  .array(z.number().int().positive())
  .refine((ids) => new Set(ids).size === ids.length, "No se permiten identificadores duplicados");

export const actionStates = ["abierta", "en_revision", "rechazada", "aprobada"] as const;

export type ActionStatus = (typeof actionStates)[number];

export const actionVersionInclude = {
  updater: { include: { roles: true } },
  responsibles: { include: { roles: true } },
  incidents: {
    include: {
      versions: {
        orderBy: LATEST_VERSION_ORDER_BY,
        take: 1,
        select: {
          id: true,
          code: true,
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
  bosEvaluations: {
    include: {
      bosTemplate: { select: { code: true } },
      bosTemplateVersion: { select: { title: true } },
      evaluator: { include: { roles: true } },
      observed: { include: { roles: true } },
      responses: { select: { frequency: true } },
    },
  },
  attachments: true,
} satisfies Prisma.ActionVersionInclude;

export const actionStateInclude = {
  updater: { include: { roles: true } },
  attachments: true,
} satisfies Prisma.ActionStateInclude;

export const actionReadInclude = {
  versions: {
    orderBy: LATEST_VERSION_ORDER_BY,
    include: actionVersionInclude,
  },
  states: {
    orderBy: LATEST_VERSION_ORDER_BY,
    include: actionStateInclude,
  },
} satisfies Prisma.ActionInclude;

export const actionDetailInclude = {
  versions: { ...actionReadInclude.versions, take: 1 },
  states: actionReadInclude.states,
} satisfies Prisma.ActionInclude;

export const actionListInclude = {
  versions: { ...actionReadInclude.versions, take: 1 },
  states: { ...actionReadInclude.states, take: 1 },
} satisfies Prisma.ActionInclude;

export type ActionPayload = Prisma.ActionGetPayload<{
  include: typeof actionListInclude;
}>;

export type ActionVersionPayload = Prisma.ActionVersionGetPayload<{
  include: typeof actionVersionInclude;
}>;

export type ActionState = Prisma.ActionStateGetPayload<{
  include: typeof actionStateInclude;
}>;

export type ActionOriginIncident = {
  id: number;
  code: string;
  description: string;
  active: boolean;
  involvedEmployees: {
    id: number;
    email: string;
    image: string | null;
    name: string;
  }[];
  involvedExternalPeople: {
    id: number;
  }[];
};

export type ActionOriginQuickObservation = Prisma.QuickObservationGetPayload<{
  include: {
    creator: { include: { roles: true } };
  };
}>;

export type ActionOriginBosEvaluation = Prisma.BosEvaluationGetPayload<{
  include: {
    bosTemplate: { select: { code: true } };
    bosTemplateVersion: { select: { title: true } };
    evaluator: { include: { roles: true } };
    observed: { include: { roles: true } };
    responses: { select: { frequency: true } };
  };
}>;

export type ActionVersion = Omit<ActionVersionPayload, "incidents"> & {
  incidents: ActionOriginIncident[];
};

export type Action = ActionModel & Omit<ActionVersionModel, "id" | "actionId">;

export type ActionListItem = Action & {
  updater: EmployeeWithDetails;
  responsibles: EmployeeWithDetails[];
  incidents: ActionOriginIncident[];
  quickObservations: ActionOriginQuickObservation[];
  bosEvaluations: ActionOriginBosEvaluation[];
  attachments: File[];
  state: string;
  stateNotes: string | null;
  stateUpdatedAt: Date;
  stateUpdatedBy: number;
  stateUpdater: EmployeeWithDetails;
  stateAttachments: File[];
};

export type ActionWithDetails = ActionListItem & {
  createdAt: Date;
};

const dueDateSchema = z.preprocess(
  (value) => {
    if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
      return new Date(`${value.trim()}T12:00:00-03:00`);
    }

    return value;
  },
  z.coerce.date({ message: "La fecha de vencimiento es inválida" }),
);

export const createActionSchema = z
  .object({
    description: z.string().trim().min(1, "La descripción es obligatoria"),
    dueDate: dueDateSchema.refine(
      (date) => toBusinessDateKey(date) >= toBusinessDateKey(new Date()),
      "La fecha de vencimiento debe ser hoy o posterior",
    ),
    responsibleIds: idsSchema.min(1, "Debe asignar al menos un responsable"),
    incidentIds: idsSchema,
    quickObservationIds: idsSchema,
    bosEvaluationIds: idsSchema,
    attachmentIds: idsSchema,
  })
  .strict()
  .refine(
    ({ incidentIds, quickObservationIds, bosEvaluationIds }) =>
      incidentIds.length > 0 || quickObservationIds.length > 0 || bosEvaluationIds.length > 0,
    "Debe vincular al menos un evento de origen",
  );

export type CreateActionInput = z.infer<typeof createActionSchema>;

export const updateActionSchema = z
  .object({
    description: z.string().trim().min(1, "La descripción es obligatoria").optional(),
    dueDate: dueDateSchema.optional(),
    responsibleIds: idsSchema.min(1, "Debe asignar al menos un responsable").optional(),
    incidentIds: idsSchema.optional(),
    quickObservationIds: idsSchema.optional(),
    bosEvaluationIds: idsSchema.optional(),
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

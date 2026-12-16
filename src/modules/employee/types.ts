import type { ActionItemData } from "@/components/action/action-item";
import type { BosEvaluationItemData } from "@/components/bos/bos-evaluation-item";
import type { IncidentItemData } from "@/components/incident/incident-item";
import type { QuickObservationItemData } from "@/components/quick-observation/quick-observation-item";
import type { Prisma } from "@/generated/prisma/client";

export type { Employee, Role } from "@/generated/prisma/client";

export type EmployeeWithDetails = Prisma.EmployeeGetPayload<{
  include: {
    roles: true;
  };
}>;

export type EmployeeWithHierarchy = Prisma.EmployeeGetPayload<{
  include: {
    roles: true;
    supervisor: {
      include: {
        roles: true;
      };
    };
    subordinates: {
      include: {
        roles: true;
      };
    };
  };
}>;

export type EmployeeParticipation = {
  involvedIncidents: IncidentItemData[];
  witnessIncidents: IncidentItemData[];
  managedIncidents: IncidentItemData[];
  proposedQuickObservations: QuickObservationItemData[];
  reviewedQuickObservations: QuickObservationItemData[];
  observedBosEvaluations: BosEvaluationItemData[];
  evaluatorBosEvaluations: BosEvaluationItemData[];
  responsibleActions: ActionItemData[];
};

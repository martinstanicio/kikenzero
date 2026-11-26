import z from "zod";

import type { Prisma } from "@/generated/prisma/client";
import type { Classification } from "@/modules/classification/types";
import type { DegreeOfInjury } from "@/modules/degree-of-injury/types";
import type { Department } from "@/modules/department/types";
import type { EmployeeWithDetails } from "@/modules/employee/types";
import type { EmploymentType } from "@/modules/employment-type/types";
import type { ExternalPerson } from "@/modules/external-person/types";
import type { File as FileRecord } from "@/modules/file/types";
import type { JobType } from "@/modules/job-type/types";
import type { OperationProcedure } from "@/modules/operation-procedure/types";
import type { Severity } from "@/modules/severity/types";
import type { ShopAxis } from "@/modules/shop-axis/types";
import type { WorkClassification } from "@/modules/work-classification/types";
import type { WorkFrequency } from "@/modules/work-frequency/types";
import type { YokotenRank } from "@/modules/yokoten-rank/types";

export const SEVERITY_COLORS = ["catastrophic", "critical", "moderate", "warning", "info"] as const;

export type SeverityColor = (typeof SEVERITY_COLORS)[number];

export const severityColorSchema = z.enum(SEVERITY_COLORS);

export const incidentFormSchema = z.object({
  type: z.enum(["T", "E"]),
  description: z.string().trim().min(1, "La descripción es obligatoria"),
  incidentDateTime: z.coerce.date(),
  location: z.string().trim().min(1, "La ubicación es obligatoria"),
  area: z.string().trim().optional(),
  departmentId: z.coerce.number().int().positive("El departamento es obligatorio"),
  managerId: z.coerce.number().int().positive("El gerente es obligatorio"),
  machineEquipment: z.string().trim().min(1, "Máquina/Equipo es obligatorio"),
  workstationName: z.string().trim().min(1, "Workstation es obligatorio"),
  severityId: z.coerce.number().int().positive("Severidad es obligatoria"),

  shopAxisId: z.coerce.number().int().positive(),
  operationProcedureId: z.coerce.number().int().positive(),
  workClassificationId: z.coerce.number().int().positive(),
  degreeOfInjuryId: z.coerce.number().int().positive(),
  yokotenRankId: z.coerce.number().int().positive(),
  employmentTypeId: z.coerce.number().int().positive(),
  workFrequencyId: z.coerce.number().int().positive(),
  jobTypeId: z.coerce.number().int().positive(),

  isGrabable: z.boolean(),
  isPrivacyCase: z.boolean(),
  isOffsite: z.boolean(),

  involvedEmployeesIds: z.array(z.coerce.number().int().positive()).default([]),
  witnessEmployeesIds: z.array(z.coerce.number().int().positive()).default([]),
  involvedExternalPeopleIds: z.array(z.coerce.number().int().positive()).default([]),
  witnessExternalPeopleIds: z.array(z.coerce.number().int().positive()).default([]),
  classificationsIds: z.array(z.coerce.number().int().positive()).default([]),
  attachmentsIds: z.array(z.coerce.number().int().positive()).default([]),
});

export type IncidentForm = z.infer<typeof incidentFormSchema>;

export type { Incident } from "@/generated/prisma/client";
export type { Department } from "@/modules/department/types";
export type { Severity } from "@/modules/severity/types";

export type IncidentWithCreatorDepartmentInvolvedPeopleSeverity = Prisma.IncidentGetPayload<{
  include: {
    creator: { include: { roles: true } };
    involvedEmployees: { include: { roles: true } };
  };
}> & {
  department: Department;
  involvedExternalPeople: ExternalPerson[];
  severity: Severity | null;
};

export type IncidentWithDetails = Prisma.IncidentGetPayload<{
  include: {
    creator: { include: { roles: true } };
    deleter: { include: { roles: true } };
    manager: { include: { roles: true } };
    involvedEmployees: { include: { roles: true } };
    attachments: true;
    witnessEmployees: { include: { roles: true } };
  };
}> & {
  department: Department;
  involvedExternalPeople: ExternalPerson[];
  witnessExternalPeople: ExternalPerson[];
  classifications: Classification[];
  severity: Severity | null;
  shopAxis: ShopAxis | null;
  operationProcedure: OperationProcedure | null;
  workClassification: WorkClassification | null;
  degreeOfInjury: DegreeOfInjury | null;
  yokotenRank: YokotenRank | null;
  employmentType: EmploymentType | null;
  workFrequency: WorkFrequency | null;
  jobType: JobType | null;
};

export type IncidentWithSeverity = Prisma.IncidentGetPayload<Record<string, never>> & {
  severity: Severity | null;
};

export type IncidentFormData = {
  classifications: Classification[];
  degreeOfInjuries: DegreeOfInjury[];
  departments: Department[];
  employees: EmployeeWithDetails[];
  employmentTypes: EmploymentType[];
  externalPeople: ExternalPerson[];
  files: FileRecord[];
  jobTypes: JobType[];
  operationProcedures: OperationProcedure[];
  severities: Severity[];
  shopAxes: ShopAxis[];
  workClassifications: WorkClassification[];
  workFrequencies: WorkFrequency[];
  yokotenRanks: YokotenRank[];
};

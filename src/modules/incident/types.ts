import z from "zod";

import type {
  Employee,
  Incident as IncidentModel,
  IncidentVersion as IncidentVersionModel,
} from "@/generated/prisma/client";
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

const requiredId = (message: string) =>
  z.preprocess(
    (value) => {
      if (value === "" || value === null || value === undefined) return undefined;

      const parsed = Number(value);

      return Number.isNaN(parsed) ? undefined : parsed;
    },
    z.number({ message }).int(message).positive(message),
  );

export const incidentFormSchema = z
  .object({
    type: z.enum(["T", "E"], { message: "El tipo de incidente es obligatorio" }),
    description: z.string().trim().min(1, "La descripción es obligatoria"),
    incidentDateTime: z.coerce.date({ message: "La fecha y hora del incidente es obligatoria" }),
    location: z.string().trim().min(1, "La ubicación es obligatoria"),
    area: z.string().trim().optional(),
    departmentId: z.coerce.number().int().positive("El departamento es obligatorio").optional(),
    newDepartment: z.string().trim().min(1).max(255).optional(),
    managerId: requiredId("El gerente responsable es obligatorio"),
    machineEquipment: z.string().trim().min(1, "La máquina o equipo es obligatorio"),
    workstationName: z.string().trim().min(1, "El puesto de trabajo es obligatorio"),
    severityId: requiredId("La severidad es obligatoria"),

    shopAxisId: requiredId("El eje de taller (Shop Axis) es obligatorio"),
    operationProcedureId: requiredId("El procedimiento de operación es obligatorio"),
    workClassificationId: requiredId("La clasificación de trabajo es obligatoria"),
    degreeOfInjuryId: requiredId("El grado de lesión es obligatorio"),
    yokotenRankId: requiredId("El rango Yokoten es obligatorio"),
    employmentTypeId: requiredId("El tipo de empleo es obligatorio"),
    workFrequencyId: requiredId("La frecuencia de trabajo es obligatoria"),
    jobTypeId: requiredId("El tipo de trabajo es obligatorio"),

    isGrabable: z.boolean(),
    isPrivacyCase: z.boolean(),
    isOffsite: z.boolean(),

    involvedEmployeesIds: z.array(z.coerce.number().int().positive()).default([]),
    witnessEmployeesIds: z.array(z.coerce.number().int().positive()).default([]),
    involvedExternalPeopleIds: z.array(z.coerce.number().int().positive()).default([]),
    witnessExternalPeopleIds: z.array(z.coerce.number().int().positive()).default([]),
    classificationsIds: z.array(z.coerce.number().int().positive()).default([]),
    newClassifications: z.array(z.string().trim().min(1).max(255)).optional(),
    attachmentsIds: z.array(z.coerce.number().int().positive()).default([]),
  })
  .refine((data) => data.departmentId !== undefined || Boolean(data.newDepartment), {
    message: "El departamento es obligatorio",
    path: ["departmentId"],
  });

export type IncidentForm = z.infer<typeof incidentFormSchema>;

export type { Department } from "@/modules/department/types";
export type { Severity } from "@/modules/severity/types";

export type Incident = IncidentModel &
  Omit<IncidentVersionModel, "id" | "incidentId" | "active" | "updatedAt" | "updatedBy">;

export type IncidentWithCreatorDepartmentInvolvedPeopleSeverity = Incident & {
  updatedAt: Date;
  updatedBy: number;
  updater: EmployeeWithDetails;
  department: Department;
  involvedEmployees: EmployeeWithDetails[];
  involvedExternalPeople: ExternalPerson[];
  severity: Severity | null;
};

export type IncidentWithDetails = Incident & {
  active: boolean;
  updatedAt: Date;
  updatedBy: number;
  updater: EmployeeWithDetails;
  manager: EmployeeWithDetails;
  department: Department;
  severity: Severity | null;
  involvedEmployees: EmployeeWithDetails[];
  witnessEmployees: EmployeeWithDetails[];
  involvedExternalPeople: ExternalPerson[];
  witnessExternalPeople: ExternalPerson[];
  classifications: Classification[];
  attachments: FileRecord[];
  shopAxis: ShopAxis | null;
  operationProcedure: OperationProcedure | null;
  workClassification: WorkClassification | null;
  degreeOfInjury: DegreeOfInjury | null;
  yokotenRank: YokotenRank | null;
  employmentType: EmploymentType | null;
  workFrequency: WorkFrequency | null;
  jobType: JobType | null;
};

export type IncidentWithSeverity = Incident & {
  severity: Severity | null;
};

export type IncidentVersion = IncidentVersionModel & {
  updater: Employee;
  manager: Employee;
  department: Department;
  severity: Severity | null;
  shopAxis: ShopAxis | null;
  operationProcedure: OperationProcedure | null;
  workClassification: WorkClassification | null;
  degreeOfInjury: DegreeOfInjury | null;
  yokotenRank: YokotenRank | null;
  employmentType: EmploymentType | null;
  workFrequency: WorkFrequency | null;
  jobType: JobType | null;
  involvedEmployees: Employee[];
  witnessEmployees: Employee[];
  involvedExternalPeople: ExternalPerson[];
  witnessExternalPeople: ExternalPerson[];
  classifications: Classification[];
  attachments: FileRecord[];
};

export type IncidentFormData = {
  canCreateClassification: boolean;
  canCreateDepartment: boolean;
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

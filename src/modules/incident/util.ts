import type { IncidentVersion as IncidentVersionModel } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { Incident, IncidentForm } from "@/modules/incident/types";

export function toIncident(id: number, version: IncidentVersionModel): Incident {
  return {
    id,
    title: version.title,
    type: version.type,
    description: version.description,
    incidentDateTime: version.incidentDateTime,
    location: version.location,
    area: version.area,
    departmentId: version.departmentId,
    managerId: version.managerId,
    machineEquipment: version.machineEquipment,
    severityId: version.severityId,
    shopAxisId: version.shopAxisId,
    operationProcedureId: version.operationProcedureId,
    workClassificationId: version.workClassificationId,
    degreeOfInjuryId: version.degreeOfInjuryId,
    yokotenRankId: version.yokotenRankId,
    employmentTypeId: version.employmentTypeId,
    workFrequencyId: version.workFrequencyId,
    jobTypeId: version.jobTypeId,
    workstationName: version.workstationName,
    isGrabable: version.isGrabable,
    isPrivacyCase: version.isPrivacyCase,
    isOffsite: version.isOffsite,
  };
}

export function haveSameIds(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false;

  const setA = new Set(a);

  return b.every((id) => setA.has(id));
}

export function hasIncidentChanges(
  current: IncidentVersionModel & {
    involvedEmployees: { id: number }[];
    witnessEmployees: { id: number }[];
    involvedExternalPeople: { id: number }[];
    witnessExternalPeople: { id: number }[];
    classifications: { id: number }[];
    attachments: { id: number }[];
  },
  next: IncidentForm,
): boolean {
  const normalizedCurrentArea = current.area ?? null;
  const normalizedNextArea = next.area?.trim() || null;

  return (
    current.type !== next.type ||
    current.description !== next.description ||
    current.incidentDateTime.getTime() !== next.incidentDateTime.getTime() ||
    current.location !== next.location ||
    normalizedCurrentArea !== normalizedNextArea ||
    current.departmentId !== next.departmentId ||
    current.managerId !== next.managerId ||
    current.machineEquipment !== next.machineEquipment ||
    current.workstationName !== next.workstationName ||
    current.severityId !== next.severityId ||
    current.shopAxisId !== next.shopAxisId ||
    current.operationProcedureId !== next.operationProcedureId ||
    current.workClassificationId !== next.workClassificationId ||
    current.degreeOfInjuryId !== next.degreeOfInjuryId ||
    current.yokotenRankId !== next.yokotenRankId ||
    current.employmentTypeId !== next.employmentTypeId ||
    current.workFrequencyId !== next.workFrequencyId ||
    current.jobTypeId !== next.jobTypeId ||
    current.isGrabable !== next.isGrabable ||
    current.isPrivacyCase !== next.isPrivacyCase ||
    current.isOffsite !== next.isOffsite ||
    !haveSameIds(
      current.involvedEmployees.map((item) => item.id),
      next.involvedEmployeesIds,
    ) ||
    !haveSameIds(
      current.witnessEmployees.map((item) => item.id),
      next.witnessEmployeesIds,
    ) ||
    !haveSameIds(
      current.involvedExternalPeople.map((item) => item.id),
      next.involvedExternalPeopleIds,
    ) ||
    !haveSameIds(
      current.witnessExternalPeople.map((item) => item.id),
      next.witnessExternalPeopleIds,
    ) ||
    !haveSameIds(
      current.classifications.map((item) => item.id),
      next.classificationsIds,
    ) ||
    !haveSameIds(
      current.attachments.map((item) => item.id),
      next.attachmentsIds,
    )
  );
}

export async function generateTitle(
  {
    incidentDateTime,
    severityId,
    type,
  }: Pick<IncidentForm, "incidentDateTime" | "severityId" | "type">,
  excludeIncidentId?: number,
): Promise<string> {
  const date = incidentDateTime.toISOString().slice(2, 10).replace(/-/g, ".");
  const PLANT = "TBAR";
  const latestSeverityVersion = await prisma.severityVersion.findFirst({
    where: { severityId },
    orderBy: LATEST_VERSION_ORDER_BY,
    select: { code: true },
  });

  if (!latestSeverityVersion) throw new Error("Nivel de severidad no encontrado");

  const baseTitle = `${date}_${PLANT}(${latestSeverityVersion.code})${type}`;

  const existingIncidents = await prisma.incidentVersion.findMany({
    where: {
      title: { startsWith: baseTitle },
      ...(excludeIncidentId ? { incidentId: { not: excludeIncidentId } } : {}),
    },
    select: { title: true },
  });

  if (existingIncidents.length === 0) return baseTitle;

  const existingTitles = new Set(existingIncidents.map((incident) => incident.title));

  if (!existingTitles.has(baseTitle)) return baseTitle;

  let counter = 1;
  while (existingTitles.has(`${baseTitle}_${String(counter).padStart(3, "0")}`)) {
    counter++;
  }

  return `${baseTitle}_${String(counter).padStart(3, "0")}`;
}

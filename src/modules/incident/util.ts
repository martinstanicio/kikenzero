import type { IncidentVersion as IncidentVersionModel, Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { LATEST_VERSION_INCLUDE, LATEST_VERSION_ORDER_BY } from "@/lib/util";
import type { Incident, IncidentForm } from "@/modules/incident/types";

export function toIncident(id: number, version: IncidentVersionModel): Incident {
  return {
    id,
    code: version.code,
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
    Boolean(next.newDepartment) ||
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
    (next.newClassifications?.length ?? 0) > 0 ||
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

export async function generateCode(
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

  const baseCode = `${date}_${PLANT}(${latestSeverityVersion.code})${type}`;

  const existingIncidents = await prisma.incidentVersion.findMany({
    where: {
      code: { startsWith: baseCode },
      ...(excludeIncidentId ? { incidentId: { not: excludeIncidentId } } : {}),
    },
    select: { code: true },
  });

  if (existingIncidents.length === 0) return baseCode;

  const existingCodes = new Set(existingIncidents.map((incident) => incident.code));

  if (!existingCodes.has(baseCode)) return baseCode;

  let counter = 1;
  while (existingCodes.has(`${baseCode}_${String(counter).padStart(3, "0")}`)) {
    counter++;
  }

  return `${baseCode}_${String(counter).padStart(3, "0")}`;
}

/**
 * Resolves existing and newly created classification IDs within a transaction,
 * reusing any active classification whose name already matches case-insensitively.
 */
export async function resolveIncidentClassificationIds(
  tx: Prisma.TransactionClient,
  classificationsIds: number[],
  newClassifications: string[],
  userId: number,
  now: Date,
): Promise<{ classificationIds: number[]; createdCount: number }> {
  if (newClassifications.length === 0) {
    return {
      classificationIds: Array.from(new Set(classificationsIds)),
      createdCount: 0,
    };
  }

  const existingItems = await tx.classification.findMany({
    include: LATEST_VERSION_INCLUDE,
  });

  const activeByName = new Map<string, number>();

  for (const item of existingItems) {
    const latest = item.versions[0];

    if (latest?.active) {
      activeByName.set(latest.name.trim().toLocaleLowerCase(), item.id);
    }
  }

  const resolvedIds = [...classificationsIds];
  let createdCount = 0;

  for (const rawName of newClassifications) {
    const name = rawName.trim();

    if (!name) continue;

    const normalized = name.toLocaleLowerCase();
    const existingId = activeByName.get(normalized);

    if (existingId !== undefined) {
      resolvedIds.push(existingId);
      continue;
    }

    const entity = await tx.classification.create({ data: {} });
    await tx.classificationVersion.create({
      data: {
        classificationId: entity.id,
        name,
        active: true,
        updatedAt: now,
        updatedBy: userId,
      },
    });

    activeByName.set(normalized, entity.id);
    resolvedIds.push(entity.id);
    createdCount++;
  }

  return {
    classificationIds: Array.from(new Set(resolvedIds)),
    createdCount,
  };
}

/**
 * Resolves an existing or newly created department ID within a transaction,
 * reusing any active department whose name already matches case-insensitively.
 */
export async function resolveIncidentDepartmentId(
  tx: Prisma.TransactionClient,
  departmentId: number | undefined,
  newDepartment: string | undefined,
  userId: number,
  now: Date,
): Promise<{ departmentId: number; created: boolean }> {
  const trimmed = newDepartment?.trim();

  if (!trimmed) {
    if (departmentId === undefined) {
      throw new Error("El departamento es obligatorio");
    }

    return { departmentId, created: false };
  }

  const existingItems = await tx.department.findMany({
    include: LATEST_VERSION_INCLUDE,
  });

  const normalized = trimmed.toLocaleLowerCase();
  const existing = existingItems.find((item) => {
    const latest = item.versions[0];

    return Boolean(latest?.active && latest.name.trim().toLocaleLowerCase() === normalized);
  });

  if (existing) {
    return { departmentId: existing.id, created: false };
  }

  const entity = await tx.department.create({ data: {} });
  await tx.departmentVersion.create({
    data: {
      departmentId: entity.id,
      name: trimmed,
      active: true,
      updatedAt: now,
      updatedBy: userId,
    },
  });

  return { departmentId: entity.id, created: true };
}

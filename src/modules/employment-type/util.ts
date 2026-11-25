import type { EmploymentTypeVersion } from "@/generated/prisma/client";
import type { EmploymentType } from "@/modules/employment-type/types";

export function toEmploymentType(id: number, version: EmploymentTypeVersion): EmploymentType {
  return {
    id,
    name: version.name,
  };
}

export function hasEmploymentTypeChanges(
  current: EmploymentTypeVersion,
  next: Partial<EmploymentTypeVersion>,
): boolean {
  return current.name !== next.name;
}

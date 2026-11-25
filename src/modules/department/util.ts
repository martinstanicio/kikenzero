import type { DepartmentVersion } from "@/generated/prisma/client";
import type { Department } from "@/modules/department/types";

export function toDepartment(id: number, version: DepartmentVersion): Department {
  return {
    id,
    code: version.code,
    name: version.name,
  };
}

export function hasDepartmentChanges(
  current: DepartmentVersion,
  next: Partial<DepartmentVersion>,
): boolean {
  return current.code !== next.code || current.name !== next.name;
}

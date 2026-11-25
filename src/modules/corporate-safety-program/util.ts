import type { CorporateSafetyProgramVersion } from "@/generated/prisma/client";
import type { CorporateSafetyProgram } from "@/modules/corporate-safety-program/types";

export function toCorporateSafetyProgram(
  id: number,
  version: CorporateSafetyProgramVersion,
): CorporateSafetyProgram {
  return {
    id,
    code: version.code,
    name: version.name,
  };
}

export function hasCorporateSafetyProgramChanges(
  current: CorporateSafetyProgramVersion,
  next: Partial<CorporateSafetyProgramVersion>,
): boolean {
  return current.code !== next.code || current.name !== next.name;
}

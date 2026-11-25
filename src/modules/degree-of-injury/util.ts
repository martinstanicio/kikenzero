import type { DegreeOfInjuryVersion } from "@/generated/prisma/client";
import type { DegreeOfInjury } from "@/modules/degree-of-injury/types";

export function toDegreeOfInjury(id: number, version: DegreeOfInjuryVersion): DegreeOfInjury {
  return {
    id,
    name: version.name,
  };
}

export function hasDegreeOfInjuryChanges(
  current: DegreeOfInjuryVersion,
  next: Partial<DegreeOfInjuryVersion>,
): boolean {
  return current.name !== next.name;
}

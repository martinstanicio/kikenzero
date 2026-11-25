import type { InjuryConsequenceVersion } from "@/generated/prisma/client";
import type { InjuryConsequence } from "@/modules/injury-consequence/types";

export function toInjuryConsequence(
  id: number,
  version: InjuryConsequenceVersion,
): InjuryConsequence {
  return {
    id,
    description: version.description,
  };
}

export function hasInjuryConsequenceChanges(
  current: InjuryConsequenceVersion,
  next: Partial<InjuryConsequenceVersion>,
): boolean {
  return current.description !== next.description;
}

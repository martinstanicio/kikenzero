import type { PotentialHarmVersion } from "@/generated/prisma/client";
import type { PotentialHarm } from "@/modules/potential-harm/types";

export function toPotentialHarm(id: number, version: PotentialHarmVersion): PotentialHarm {
  return {
    id,
    description: version.description,
  };
}

export function hasPotentialHarmChanges(
  current: PotentialHarmVersion,
  next: Partial<PotentialHarmVersion>,
): boolean {
  return current.description !== next.description;
}

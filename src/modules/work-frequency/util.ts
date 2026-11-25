import type { WorkFrequencyVersion } from "@/generated/prisma/client";
import type { WorkFrequency } from "@/modules/work-frequency/types";

export function toWorkFrequency(id: number, version: WorkFrequencyVersion): WorkFrequency {
  return {
    id,
    name: version.name,
  };
}

export function hasWorkFrequencyChanges(
  current: WorkFrequencyVersion,
  next: Partial<WorkFrequencyVersion>,
): boolean {
  return current.name !== next.name;
}

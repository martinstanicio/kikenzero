import type { WorkClassificationVersion } from "@/generated/prisma/client";
import type { WorkClassification } from "@/modules/work-classification/types";

export function toWorkClassification(
  id: number,
  version: WorkClassificationVersion,
): WorkClassification {
  return {
    id,
    name: version.name,
  };
}

export function hasWorkClassificationChanges(
  current: WorkClassificationVersion,
  next: Partial<WorkClassificationVersion>,
): boolean {
  return current.name !== next.name;
}

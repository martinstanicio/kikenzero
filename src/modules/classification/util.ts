import type { ClassificationVersion } from "@/generated/prisma/client";
import type { Classification } from "@/modules/classification/types";

export function toClassification(id: number, version: ClassificationVersion): Classification {
  return {
    id,
    name: version.name,
  };
}

export function hasClassificationChanges(
  current: ClassificationVersion,
  next: Partial<ClassificationVersion>,
): boolean {
  return current.name !== next.name;
}

import type { JobTypeVersion } from "@/generated/prisma/client";
import type { JobType } from "@/modules/job-type/types";

export function toJobType(id: number, version: JobTypeVersion): JobType {
  return {
    id,
    name: version.name,
  };
}

export function hasJobTypeChanges(current: JobTypeVersion, next: Partial<JobTypeVersion>): boolean {
  return current.name !== next.name;
}

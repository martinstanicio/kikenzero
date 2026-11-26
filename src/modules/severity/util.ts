import type { SeverityVersion } from "@/generated/prisma/client";
import type { Severity } from "@/modules/severity/types";

export function toSeverity(id: number, version: SeverityVersion): Severity {
  return {
    id,
    code: version.code,
    name: version.name,
    color: version.color,
  };
}

export function hasSeverityChanges(
  current: SeverityVersion,
  next: Partial<SeverityVersion>,
): boolean {
  return current.code !== next.code || current.name !== next.name || current.color !== next.color;
}

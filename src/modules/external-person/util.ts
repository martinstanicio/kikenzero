import type { ExternalPersonVersion } from "@/generated/prisma/client";
import type { ExternalPerson } from "@/modules/external-person/types";

export function toExternalPerson(id: number, version: ExternalPersonVersion): ExternalPerson {
  return {
    id,
    name: version.name,
    phone: version.phone,
    email: version.email,
    notes: version.notes,
  };
}

export function hasExternalPersonChanges(
  current: ExternalPersonVersion,
  next: Partial<ExternalPersonVersion>,
): boolean {
  return (
    current.name !== next.name ||
    (current.phone || null) !== (next.phone || null) ||
    (current.email || null) !== (next.email || null) ||
    (current.notes || null) !== (next.notes || null)
  );
}

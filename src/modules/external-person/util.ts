import type { ExternalPersonVersion, Prisma } from "@/generated/prisma/client";
import type { ExternalPerson } from "@/modules/external-person/types";

export const LATEST_EXTERNAL_PERSON_VERSION_ORDER_BY: Prisma.ExternalPersonVersionOrderByWithRelationInput[] =
  [{ updatedAt: "desc" }, { id: "desc" }];

type ExternalPersonComparable = {
  name: string;
  phone?: string | null;
  email?: string | null;
  notes?: string | null;
};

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
  current: ExternalPersonComparable,
  next: ExternalPersonComparable,
): boolean {
  return (
    current.name !== next.name ||
    (current.phone || null) !== (next.phone || null) ||
    (current.email || null) !== (next.email || null) ||
    (current.notes || null) !== (next.notes || null)
  );
}

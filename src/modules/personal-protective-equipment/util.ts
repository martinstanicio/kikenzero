import type { PersonalProtectiveEquipmentVersion } from "@/generated/prisma/client";
import type { PersonalProtectiveEquipment } from "@/modules/personal-protective-equipment/types";

export function toPersonalProtectiveEquipment(
  id: number,
  version: PersonalProtectiveEquipmentVersion,
): PersonalProtectiveEquipment {
  return {
    id,
    name: version.name,
  };
}

export function hasPersonalProtectiveEquipmentChanges(
  current: PersonalProtectiveEquipmentVersion,
  next: Partial<PersonalProtectiveEquipmentVersion>,
): boolean {
  return current.name !== next.name;
}

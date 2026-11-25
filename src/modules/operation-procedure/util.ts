import type { OperationProcedureVersion } from "@/generated/prisma/client";
import type { OperationProcedure } from "@/modules/operation-procedure/types";

export function toOperationProcedure(
  id: number,
  version: OperationProcedureVersion,
): OperationProcedure {
  return {
    id,
    name: version.name,
  };
}

export function hasOperationProcedureChanges(
  current: OperationProcedureVersion,
  next: Partial<OperationProcedureVersion>,
): boolean {
  return current.name !== next.name;
}

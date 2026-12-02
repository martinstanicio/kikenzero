import { type ActionStatus, actionStates } from "@/modules/action/types";

export const actionStatusLabels: Record<ActionStatus, string> = {
  abierta: "Abierta",
  en_revision: "En revisión",
  rechazada: "Rechazada",
  aprobada: "Aprobada",
};

export const actionStatusVariants = {
  abierta: "warning",
  en_revision: "info",
  rechazada: "destructive",
  aprobada: "success",
} as const;

export function isActionStatus(value: string): value is ActionStatus {
  return actionStates.some((state) => state === value);
}

export function getActionStatusLabel(value: string) {
  if (!isActionStatus(value)) {
    throw new Error(`Estado de acción desconocido: ${value}`);
  }

  return actionStatusLabels[value];
}

export function getActionStatusVariant(value: string) {
  if (!isActionStatus(value)) {
    throw new Error(`Estado de acción desconocido: ${value}`);
  }

  return actionStatusVariants[value];
}

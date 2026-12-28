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
  rechazada: "critical",
  aprobada: "success",
} as const;

export function formatActionCode(id: number): string {
  return `AC-${id}`;
}

export function isActionStatus(value: string): value is ActionStatus {
  return actionStates.some((state) => state === value);
}

export function getActionStatusLabel(value: string) {
  if (!isActionStatus(value)) {
    throw new Error(`Estado de acción desconocido: ${value}`);
  }

  return actionStatusLabels[value];
}

const BUSINESS_DATE_FORMATTER = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: "America/Buenos_Aires",
});

export function toBusinessDateKey(date: Date): string {
  return BUSINESS_DATE_FORMATTER.format(date);
}

export function isActionOverdue(
  state: string,
  dueDate: Date,
  referenceDate: Date = new Date(),
): boolean {
  if (state !== "abierta" && state !== "rechazada") {
    return false;
  }

  return toBusinessDateKey(referenceDate) > toBusinessDateKey(dueDate);
}

export function isActionDueSoon(
  state: string,
  dueDate: Date,
  days: number = 7,
  referenceDate: Date = new Date(),
): boolean {
  if (state !== "abierta" && state !== "rechazada") {
    return false;
  }

  const dueKey = toBusinessDateKey(dueDate);
  const todayKey = toBusinessDateKey(referenceDate);
  const limitKey = toBusinessDateKey(
    new Date(referenceDate.getTime() + days * 24 * 60 * 60 * 1000),
  );

  return dueKey >= todayKey && dueKey <= limitKey;
}

export function getActionStatusVariant(value: string) {
  if (!isActionStatus(value)) {
    throw new Error(`Estado de acción desconocido: ${value}`);
  }

  return actionStatusVariants[value];
}

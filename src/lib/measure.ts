import type { Measure } from "@/generated/prisma/client";

export enum MeasureObjective {
  ELIMINACION_RIESGO = "ELIMINACION_RIESGO",
  SUSTITUCION_PROCESO = "SUSTITUCION_PROCESO",
}

export enum MeasureStatus {
  IMPLEMENTADA = "Implementada",
  PENDIENTE = "Pendiente",
  VENCIDA = "Vencida",
}

export const measureObjectiveLabels: Record<MeasureObjective, string> = {
  [MeasureObjective.ELIMINACION_RIESGO]: "Eliminación de riesgo",
  [MeasureObjective.SUSTITUCION_PROCESO]: "Sustitución de proceso",
};

export function getMeasureStatus(measure: Measure): MeasureStatus {
  if (measure.actualImplementationDate) return MeasureStatus.IMPLEMENTADA;

  const targetDate = new Date(measure.targetImplementationDate);
  const now = new Date();

  if (now > targetDate) return MeasureStatus.VENCIDA;

  return MeasureStatus.PENDIENTE;
}

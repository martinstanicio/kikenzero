import type { Measure } from "@/generated/prisma/client";

import { MeasureStatus } from "./types";

export function getMeasureStatus(measure: Measure): MeasureStatus {
  if (measure.actualImplementationDate) return MeasureStatus.IMPLEMENTADA;

  const targetDate = new Date(measure.targetImplementationDate);
  const now = new Date();

  if (now > targetDate) return MeasureStatus.VENCIDA;

  return MeasureStatus.PENDIENTE;
}

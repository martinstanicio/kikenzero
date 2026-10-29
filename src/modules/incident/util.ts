import { prisma } from "@/lib/prisma";

import { IncidentForm } from "./types";

export async function generateTitle({
  incidentDateTime,
  severityId,
  type,
}: IncidentForm): Promise<string> {
  const date = incidentDateTime.toISOString().slice(2, 10).replace(/-/g, ".");
  const PLANT = "TBAR";
  const severity = await prisma.severity.findUnique({
    where: { id: severityId },
    select: { code: true },
  });

  if (!severity) throw new Error("Nivel de severidad no encontrado");

  return `${date}_${PLANT}(${severity.code})${type}`;
}

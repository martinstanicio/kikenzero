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

  const baseTitle = `${date}_${PLANT}(${severity.code})${type}`;

  const existingIncidents = await prisma.incident.findMany({
    where: {
      title: { startsWith: baseTitle },
    },
    select: { title: true },
  });

  if (existingIncidents.length === 0) return baseTitle;

  const existingTitles = new Set(existingIncidents.map((incident) => incident.title));

  if (!existingTitles.has(baseTitle)) return baseTitle;

  let counter = 1;
  while (existingTitles.has(`${baseTitle}_${String(counter).padStart(3, "0")}`)) {
    counter++;
  }

  return `${baseTitle}_${String(counter).padStart(3, "0")}`;
}

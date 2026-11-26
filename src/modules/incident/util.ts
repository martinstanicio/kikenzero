import { prisma } from "@/lib/prisma";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";

import { IncidentForm } from "./types";

export async function generateTitle({
  incidentDateTime,
  severityId,
  type,
}: IncidentForm): Promise<string> {
  const date = incidentDateTime.toISOString().slice(2, 10).replace(/-/g, ".");
  const PLANT = "TBAR";
  const latestSeverityVersion = await prisma.severityVersion.findFirst({
    where: { severityId },
    orderBy: LATEST_VERSION_ORDER_BY,
    select: { code: true },
  });

  if (!latestSeverityVersion) throw new Error("Nivel de severidad no encontrado");

  const baseTitle = `${date}_${PLANT}(${latestSeverityVersion.code})${type}`;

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

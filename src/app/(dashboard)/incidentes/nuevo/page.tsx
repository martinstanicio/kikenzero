import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { IncidentForm } from "@/components/incident-form";
import { Button } from "@/components/ui/button";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Nuevo incidente",
  description: "Registrar un nuevo reporte de incidente.",
};

export default async function NewIncidentPage() {
  if (!(await hasPermissions({ incident: ["create"] }))) forbidden();

  const user = await getCurrentUser();

  const [
    employees,
    externalPeople,
    severities,
    shopAxes,
    operationProcedures,
    workClassifications,
    degreeOfInjuries,
    yokotenRanks,
    employmentTypes,
    workFrequencies,
    jobTypes,
    classifications,
    files,
    departments,
  ] = await Promise.all([
    prisma.employee.findMany({
      select: {
        id: true,
        name: true,
        username: true,
        position: true,
        email: true,
        image: true,
        role: true,
        organizationalUnit: true,
      },
    }),
    prisma.externalPerson.findMany({
      select: { id: true, name: true, email: true, phone: true, notes: true },
    }),
    prisma.severity.findMany({
      where: { isActive: true },
      select: { code: true, color: true, id: true, name: true },
    }),
    prisma.shopAxis.findMany({
      select: { id: true, name: true },
    }),
    prisma.operationProcedure.findMany({
      select: { id: true, name: true },
    }),
    prisma.workClassification.findMany({
      select: { id: true, name: true },
    }),
    prisma.degreeOfInjury.findMany({
      select: { id: true, name: true },
    }),
    prisma.yokotenRank.findMany({
      select: { id: true, name: true },
    }),
    prisma.employmentType.findMany({
      select: { id: true, name: true },
    }),
    prisma.workFrequency.findMany({
      select: { id: true, name: true },
    }),
    prisma.jobType.findMany({
      select: { id: true, name: true },
    }),
    prisma.classification.findMany({
      select: { id: true, name: true },
    }),
    prisma.file.findMany({
      where: { deletedAt: null },
      select: { id: true, name: true, mimeType: true },
    }),
    prisma.department.findMany({
      select: { id: true, name: true, code: true },
    }),
  ]);

  const data = {
    departments,
    employees,
    externalPeople,
    severities,
    shopAxes,
    operationProcedures,
    workClassifications,
    degreeOfInjuries,
    yokotenRanks,
    employmentTypes,
    workFrequencies,
    jobTypes,
    classifications,
    files,
  };

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <BreadcrumbTitle title="Nuevo incidente" />
      <div className="flex items-center justify-between gap-4">
        <Button
          nativeButton={false}
          render={<Link href="/incidentes" />}
          size="sm"
          variant="outline"
        >
          <IconArrowLeft />
          <span>Volver a incidentes</span>
        </Button>
      </div>

      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Nuevo incidente</h1>
        <p className="text-sm text-muted-foreground">
          Complete el formulario para registrar un nuevo incidente en la planta.
        </p>
      </div>

      <IncidentForm currentUserId={Number(user.id)} data={data} />
    </div>
  );
}

import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden, redirect } from "next/navigation";

import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { IncidentForm } from "@/components/incident/incident-form";
import { Button } from "@/components/ui/button";
import { hasPermissions } from "@/lib/permissions";
import { getIncident, getIncidentFormData } from "@/modules/incident/actions/read";

export async function generateMetadata({
  params,
}: PageProps<"/incidentes/[code]/editar">): Promise<Metadata> {
  if (!(await hasPermissions({ incident: ["update"] }))) forbidden();

  const { code } = await params;

  return {
    title: `Modificar incidente ${code}`,
    description: `Modificar los datos del incidente ${code}`,
  };
}

export default async function EditIncidentPage({ params }: PageProps<"/incidentes/[code]/editar">) {
  if (!(await hasPermissions({ incident: ["update"] }))) forbidden();

  const { code } = await params;
  const [incidentResponse, formDataResponse] = await Promise.all([
    getIncident(code),
    getIncidentFormData(),
  ]);

  if (!incidentResponse.success) throw new Error(incidentResponse.data.message);
  if (!formDataResponse.success) throw new Error(formDataResponse.data.message);

  const incident = incidentResponse.data;

  if (incident.code !== code) redirect(`/incidentes/${incident.code}/editar`);

  if (!incident.active) redirect(`/incidentes/${incident.code}`);

  return (
    <>
      <BreadcrumbTitle title="Modificar" />
      <div className="flex items-center justify-between gap-4">
        <Button
          nativeButton={false}
          render={<Link href={`/incidentes/${incident.code}`} />}
          size="sm"
          variant="outline"
        >
          <IconArrowLeft />
          <span>Volver al incidente</span>
        </Button>
      </div>

      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Modificar incidente</h1>
        <p className="text-sm text-muted-foreground">{incident.code}</p>
      </div>

      <IncidentForm data={formDataResponse.data} incident={incident} />
    </>
  );
}

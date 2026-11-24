import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";

import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { IncidentForm } from "@/components/incident/incident-form";
import { Button } from "@/components/ui/button";
import { getIncidentFormData } from "@/modules/incident/actions/read";

export const metadata: Metadata = {
  title: "Nuevo incidente",
  description: "Registrar un nuevo reporte de incidente.",
};

export default async function NewIncidentPage() {
  const response = await getIncidentFormData();

  if (!response.success) throw new Error(response.data.message);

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

      <IncidentForm data={response.data} />
    </div>
  );
}

import type { Metadata } from "next";
import { forbidden } from "next/navigation";

import { IncidentList } from "@/components/incident/incident-list";
import { hasPermissions } from "@/lib/has-permissions";

export const metadata: Metadata = {
  title: "Incidentes | Kikenzero",
  description: "Listado de incidentes reportados en la planta.",
};

export default async function IncidentsPage() {
  if (!(await hasPermissions({ incident: ["read"] }))) forbidden();

  const canCreate = await hasPermissions({ incident: ["create"] });

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Incidentes</h1>
        <p className="text-sm text-muted-foreground">
          Listado de incidentes reportados en la planta.
        </p>
      </div>

      <IncidentList canCreate={canCreate} />
    </div>
  );
}

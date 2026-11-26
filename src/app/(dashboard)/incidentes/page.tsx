import type { Metadata } from "next";
import { forbidden } from "next/navigation";

import { IncidentList } from "@/components/incident/incident-list";
import { hasPermissions } from "@/lib/has-permissions";
import { getIncidents } from "@/modules/incident/actions/read";
import { getSeveritiesWithCount } from "@/modules/severity/actions/read";

export const metadata: Metadata = {
  title: "Incidentes",
  description: "Listado de incidentes reportados en la planta.",
};

export default async function IncidentsPage() {
  if (!(await hasPermissions({ incident: ["read"], severity: ["read"] }))) forbidden();

  const [canCreate, incidentsRes, severitiesRes] = await Promise.all([
    hasPermissions({ incident: ["create"] }),
    getIncidents(),
    getSeveritiesWithCount(),
  ]);

  const incidents = incidentsRes.success ? incidentsRes.data : [];
  const severities = severitiesRes.success ? severitiesRes.data : [];

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Incidentes</h1>
        <p className="text-sm text-muted-foreground">
          Listado de incidentes reportados en la planta.
        </p>
      </div>

      <IncidentList canCreate={canCreate} incidents={incidents} severities={severities} />
    </div>
  );
}

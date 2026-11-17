import type { Metadata } from "next";
import { forbidden } from "next/navigation";

import { BirdPyramid } from "@/components/bird-pyramid";
import { SeverityCardGroup } from "@/components/severity/severity-card-group";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { hasPermissions } from "@/lib/has-permissions";
import { getIncidents } from "@/modules/incident/actions/read";
import { getQuickObservations } from "@/modules/quick-observation/actions/read";
import { getSeveritiesWithLatestIncident } from "@/modules/severity/actions/read";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Panel de control general de seguridad e higiene.",
};

export default async function DashboardPage() {
  if (!(await hasPermissions({ incident: ["read"], severity: ["read"] }))) forbidden();

  const canReadQuickObservations = await hasPermissions({ "quick-observation": ["read"] });

  const [severitiesRes, incidentsRes, quickObservationsRes] = await Promise.all([
    getSeveritiesWithLatestIncident(),
    getIncidents(),
    canReadQuickObservations
      ? getQuickObservations()
      : Promise.resolve({ success: true, data: [] }),
  ]);

  const severities = severitiesRes.success ? severitiesRes.data : [];
  const incidents = incidentsRes.success ? incidentsRes.data : [];
  const quickObservations = quickObservationsRes.success ? quickObservationsRes.data : [];

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Panel de control y métricas de seguridad en planta.
        </p>
      </div>

      <SeverityCardGroup severities={severities} />

      <Card>
        <CardHeader>
          <CardTitle>Pirámide de Bird</CardTitle>
          <CardDescription>
            Distribución de incidentes y observaciones rápidas reportadas.
          </CardDescription>
        </CardHeader>
        <CardContent className="items-center">
          <BirdPyramid incidents={incidents} quickObservations={quickObservations} />
        </CardContent>
      </Card>
    </div>
  );
}

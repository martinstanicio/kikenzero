import { IconChecklist, IconEyeSearch, IconFall } from "@tabler/icons-react";
import type { Metadata } from "next";
import { forbidden } from "next/navigation";

import { ActionItem } from "@/components/action/action-item";
import { BirdPyramid } from "@/components/bird-pyramid";
import { QuickObservationItem } from "@/components/quick-observation/quick-observation-item";
import { SeverityCardGroup } from "@/components/severity/severity-card-group";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ItemGroup } from "@/components/ui/item";
import { hasPermissions } from "@/lib/permissions";
import { getActions } from "@/modules/action/actions/read";
import { getIncidents } from "@/modules/incident/actions/read";
import { getQuickObservations } from "@/modules/quick-observation/actions/read";
import { getSeveritiesWithLatestIncident } from "@/modules/severity/actions/read";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Panel de control general de seguridad e higiene.",
};

export default async function DashboardPage() {
  if (!(await hasPermissions({ incident: ["read"], severity: ["read"] }))) forbidden();

  const [canReadQuickObservations, canReviewActions] = await Promise.all([
    hasPermissions({ "quick-observation": ["read"] }),
    hasPermissions({ action: ["review"] }),
  ]);

  const [severitiesRes, incidentsRes, quickObservationsRes, pendingActionsRes] = await Promise.all([
    getSeveritiesWithLatestIncident(),
    getIncidents(),
    canReadQuickObservations
      ? getQuickObservations()
      : Promise.resolve({ success: true, data: [] }),
    canReviewActions
      ? getActions({ state: "en_revision" })
      : Promise.resolve({ success: true, data: [] }),
  ]);

  const severities = severitiesRes.success ? severitiesRes.data : [];
  const incidents = incidentsRes.success ? incidentsRes.data : [];
  const quickObservations = quickObservationsRes.success ? quickObservationsRes.data : [];
  const pendingQuickObservations = quickObservations.filter(
    (observation) => !observation.deletedAt && observation.status === "pendiente",
  );
  const pendingReviewActions = pendingActionsRes.success ? pendingActionsRes.data : [];

  const showQuickObservationsCard = canReadQuickObservations && pendingQuickObservations.length > 0;
  const showPendingActionsCard = canReviewActions && pendingReviewActions.length > 0;

  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Panel de control y métricas de seguridad en planta.
        </p>
      </div>

      <SeverityCardGroup severities={severities} />

      <div className="flex gap-6 max-lg:flex-col lg:items-start">
        <Card className="flex-1">
          <CardHeader>
            <CardTitle>Pirámide de Bird</CardTitle>
            <CardAction className="flex gap-2">
              <IconFall />
              <IconEyeSearch />
            </CardAction>
          </CardHeader>
          <CardContent className="items-center">
            <BirdPyramid incidents={incidents} quickObservations={quickObservations} />
          </CardContent>
        </Card>

        {(showQuickObservationsCard || showPendingActionsCard) && (
          <div className="flex flex-1 flex-col gap-6">
            {showQuickObservationsCard && (
              <Card>
                <CardHeader>
                  <CardTitle>Observaciones rápidas pendientes</CardTitle>
                  <CardAction>
                    <IconEyeSearch />
                  </CardAction>
                </CardHeader>
                <CardContent>
                  <ItemGroup>
                    {pendingQuickObservations.map((observation) => (
                      <QuickObservationItem key={observation.id} observation={observation} />
                    ))}
                  </ItemGroup>
                </CardContent>
              </Card>
            )}

            {showPendingActionsCard && (
              <Card>
                <CardHeader>
                  <CardTitle>Acciones pendientes de revisión</CardTitle>
                  <CardAction>
                    <IconChecklist />
                  </CardAction>
                </CardHeader>
                <CardContent>
                  <ItemGroup>
                    {pendingReviewActions.map((action) => (
                      <ActionItem action={action} key={action.id} />
                    ))}
                  </ItemGroup>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </>
  );
}

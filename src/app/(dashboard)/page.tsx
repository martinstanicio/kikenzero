import { IconChecklist, IconClipboardCheck, IconEyeSearch, IconFall } from "@tabler/icons-react";
import type { Metadata } from "next";
import { forbidden } from "next/navigation";

import { ActionItem } from "@/components/action/action-item";
import { BirdPyramid } from "@/components/bird-pyramid";
import { BosEvaluationItem } from "@/components/bos/bos-evaluation-item";
import { IncidentItem } from "@/components/incident/incident-item";
import { QuickObservationItem } from "@/components/quick-observation/quick-observation-item";
import { SeverityCardGroup } from "@/components/severity/severity-card-group";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { ItemGroup } from "@/components/ui/item";
import { hasPermissions } from "@/lib/permissions";
import { getActions } from "@/modules/action/actions/read";
import { getBosEvaluations } from "@/modules/bos-evaluation/actions/read";
import { getIncidents } from "@/modules/incident/actions/read";
import { getQuickObservations } from "@/modules/quick-observation/actions/read";
import { getSeveritiesWithLatestIncident } from "@/modules/severity/actions/read";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Panel de control general de seguridad e higiene.",
};

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export default async function DashboardPage() {
  if (!(await hasPermissions({ incident: ["read"], severity: ["read"] }))) forbidden();

  const [canReadQuickObservations, canReviewActions, canReadBosEvaluations] = await Promise.all([
    hasPermissions({ "quick-observation": ["read"] }),
    hasPermissions({ action: ["review"] }),
    hasPermissions({ "bos-evaluation": ["read"] }),
  ]);

  const [severitiesRes, incidentsRes, quickObservationsRes, pendingActionsRes, bosEvaluationsRes] =
    await Promise.all([
      getSeveritiesWithLatestIncident(),
      getIncidents(),
      canReadQuickObservations
        ? getQuickObservations()
        : Promise.resolve({ success: true, data: [] }),
      canReviewActions
        ? getActions({ state: "en_revision" })
        : Promise.resolve({ success: true, data: [] }),
      canReadBosEvaluations ? getBosEvaluations() : Promise.resolve({ success: true, data: [] }),
    ]);

  const severities = severitiesRes.success ? severitiesRes.data : [];
  const incidents = incidentsRes.success ? incidentsRes.data : [];
  const quickObservations = quickObservationsRes.success ? quickObservationsRes.data : [];
  const pendingQuickObservations = quickObservations.filter(
    (observation) => !observation.deletedAt && observation.status === "pendiente",
  );
  const pendingReviewActions = pendingActionsRes.success ? pendingActionsRes.data : [];
  const bosEvaluations = bosEvaluationsRes.success ? bosEvaluationsRes.data : [];

  const sevenDaysAgo = Date.now() - SEVEN_DAYS_MS;
  const recentIncidents = incidents.filter(
    (incident) => incident.incidentDateTime.getTime() >= sevenDaysAgo,
  );
  const recentBosEvaluations = bosEvaluations.filter(
    (evaluation) => evaluation.evaluationDate.getTime() >= sevenDaysAgo,
  );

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

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Incidentes en los últimos 7 días</CardTitle>
            <CardAction>
              <IconFall />
            </CardAction>
          </CardHeader>
          <CardContent>
            {recentIncidents.length === 0 ? (
              <Empty className="border">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <IconFall />
                  </EmptyMedia>
                  <EmptyTitle>Sin incidentes recientes</EmptyTitle>
                  <EmptyDescription>
                    No se registraron incidentes en los últimos 7 días.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <ItemGroup>
                {recentIncidents.map((incident) => (
                  <IncidentItem incident={incident} key={incident.id} />
                ))}
              </ItemGroup>
            )}
          </CardContent>
        </Card>

        {canReadBosEvaluations && (
          <Card>
            <CardHeader>
              <CardTitle>BOS en los últimos 7 días</CardTitle>
              <CardAction>
                <IconClipboardCheck />
              </CardAction>
            </CardHeader>
            <CardContent>
              {recentBosEvaluations.length === 0 ? (
                <Empty className="border">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <IconClipboardCheck />
                    </EmptyMedia>
                    <EmptyTitle>Sin respuestas BOS recientes</EmptyTitle>
                    <EmptyDescription>
                      No se registraron evaluaciones BOS visibles en los últimos 7 días.
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              ) : (
                <ItemGroup>
                  {recentBosEvaluations.map((evaluation) => (
                    <BosEvaluationItem evaluation={evaluation} key={evaluation.id} />
                  ))}
                </ItemGroup>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}

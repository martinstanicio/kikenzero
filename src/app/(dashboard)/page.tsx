import { IconChecklist, IconClipboardCheck, IconEyeSearch, IconFall } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden } from "next/navigation";

import { ActionItem } from "@/components/action/action-item";
import { BirdPyramid } from "@/components/bird-pyramid";
import { BosEvaluationItem } from "@/components/bos/bos-evaluation-item";
import { IncidentItem } from "@/components/incident/incident-item";
import { QuickObservationItem } from "@/components/quick-observation/quick-observation-item";
import { SeverityCardGroup } from "@/components/severity/severity-card-group";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ItemGroup } from "@/components/ui/item";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { hasPermissions } from "@/lib/permissions";
import { getActions } from "@/modules/action/actions/read";
import { isActionDueSoon, isActionOverdue } from "@/modules/action/presentation";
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

  const [
    canReadQuickObservations,
    canReadActions,
    canReviewActions,
    canReadBosEvaluations,
    canCreateIncident,
    canCreateQuickObservation,
    canCreateAction,
    canCreateBosEvaluation,
  ] = await Promise.all([
    hasPermissions({ "quick-observation": ["read"] }),
    hasPermissions({ action: ["read"] }),
    hasPermissions({ action: ["review"] }),
    hasPermissions({ "bos-evaluation": ["read"] }),
    hasPermissions({ incident: ["create"] }),
    hasPermissions({ "quick-observation": ["create"] }),
    hasPermissions({ action: ["create"] }),
    hasPermissions({ "bos-evaluation": ["create"], "bos-template": ["read"] }),
  ]);

  const [severitiesRes, incidentsRes, quickObservationsRes, actionsRes, bosEvaluationsRes] =
    await Promise.all([
      getSeveritiesWithLatestIncident(),
      getIncidents(),
      canReadQuickObservations
        ? getQuickObservations()
        : Promise.resolve({ success: true, data: [] }),
      canReadActions ? getActions() : Promise.resolve({ success: true, data: [] }),
      canReadBosEvaluations ? getBosEvaluations() : Promise.resolve({ success: true, data: [] }),
    ]);

  const severities = severitiesRes.success ? severitiesRes.data : [];
  const incidents = incidentsRes.success ? incidentsRes.data : [];
  const quickObservations = quickObservationsRes.success ? quickObservationsRes.data : [];
  const pendingQuickObservations = quickObservations.filter(
    (observation) => !observation.deletedAt && observation.status === "pendiente",
  );
  const actions = actionsRes.success ? actionsRes.data : [];
  const overdueActions = actions
    .filter((action) => isActionOverdue(action.state, action.dueDate))
    .toSorted((a, b) => a.dueDate.getTime() - b.dueDate.getTime());
  const pendingReviewActions = canReviewActions
    ? actions.filter((action) => action.state === "en_revision")
    : [];
  const dueSoonActions = actions
    .filter((action) => isActionDueSoon(action.state, action.dueDate))
    .toSorted((a, b) => a.dueDate.getTime() - b.dueDate.getTime());
  const dashboardActions = [...overdueActions, ...pendingReviewActions, ...dueSoonActions];
  const bosEvaluations = bosEvaluationsRes.success ? bosEvaluationsRes.data : [];

  const sevenDaysAgo = Date.now() - SEVEN_DAYS_MS;
  const recentIncidents = incidents.filter(
    (incident) => incident.incidentDateTime.getTime() >= sevenDaysAgo,
  );
  const recentBosEvaluations = bosEvaluations.filter(
    (evaluation) => evaluation.evaluationDate.getTime() >= sevenDaysAgo,
  );

  const showQuickObservationsCard = canReadQuickObservations && pendingQuickObservations.length > 0;
  const showActionsCard = canReadActions && dashboardActions.length > 0;
  const showRecentIncidentsCard = recentIncidents.length > 0;
  const showRecentBosCard = canReadBosEvaluations && recentBosEvaluations.length > 0;
  const showQuickActions =
    canCreateIncident || canCreateQuickObservation || canCreateAction || canCreateBosEvaluation;

  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Panel de control y métricas de seguridad en planta.
        </p>
      </div>

      {showQuickActions && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {canCreateIncident && (
            <Button
              className="flex-1"
              nativeButton={false}
              render={<Link href="/incidentes/nuevo" />}
              variant="outline"
            >
              <IconFall />
              <span>Nuevo incidente</span>
            </Button>
          )}
          {canCreateQuickObservation && (
            <Button
              className="flex-1"
              nativeButton={false}
              render={<Link href="/observaciones-rapidas/nueva" />}
              variant="outline"
            >
              <IconEyeSearch />
              <span>Nueva observación rápida</span>
            </Button>
          )}
          {canCreateAction && (
            <Button
              className="flex-1"
              nativeButton={false}
              render={<Link href="/acciones/nueva" />}
              variant="outline"
            >
              <IconChecklist />
              <span>Nueva acción</span>
            </Button>
          )}
          {canCreateBosEvaluation && (
            <Button
              className="flex-1"
              nativeButton={false}
              render={<Link href="/bos" />}
              variant="outline"
            >
              <IconClipboardCheck />
              <span>Nueva evaluación BOS</span>
            </Button>
          )}
        </div>
      )}

      <SeverityCardGroup severities={severities} />

      <div className="flex gap-6 max-lg:flex-col lg:items-start">
        <div className="flex flex-1 flex-col gap-6">
          <Card>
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

          {showRecentIncidentsCard && (
            <Card>
              <CardHeader>
                <CardTitle>Incidentes en los últimos 7 días</CardTitle>
                <CardAction>
                  <IconFall />
                </CardAction>
              </CardHeader>
              <CardContent>
                <ItemGroup>
                  {recentIncidents.map((incident) => (
                    <Tooltip key={incident.id}>
                      <TooltipTrigger
                        render={
                          <IncidentItem
                            incident={incident}
                            render={<Link href={`/incidentes/${incident.code}`} />}
                          />
                        }
                      />
                      <TooltipContent>Ver incidente</TooltipContent>
                    </Tooltip>
                  ))}
                </ItemGroup>
              </CardContent>
            </Card>
          )}

          {showRecentBosCard && (
            <Card>
              <CardHeader>
                <CardTitle>BOS en los últimos 7 días</CardTitle>
                <CardAction>
                  <IconClipboardCheck />
                </CardAction>
              </CardHeader>
              <CardContent>
                <ItemGroup>
                  {recentBosEvaluations.map((evaluation) => (
                    <Tooltip key={evaluation.id}>
                      <TooltipTrigger
                        render={
                          <BosEvaluationItem
                            evaluation={evaluation}
                            render={<Link href={`/bos/${evaluation.bosTemplateCode}`} />}
                          />
                        }
                      />
                      <TooltipContent>Ver BOS</TooltipContent>
                    </Tooltip>
                  ))}
                </ItemGroup>
              </CardContent>
            </Card>
          )}
        </div>

        {(showQuickObservationsCard || showActionsCard) && (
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
                      <Tooltip key={observation.id}>
                        <TooltipTrigger
                          render={
                            <QuickObservationItem
                              observation={observation}
                              render={<Link href={`/observaciones-rapidas/${observation.code}`} />}
                            />
                          }
                        />
                        <TooltipContent>Ver observación rápida</TooltipContent>
                      </Tooltip>
                    ))}
                  </ItemGroup>
                </CardContent>
              </Card>
            )}

            {showActionsCard && (
              <Card>
                <CardHeader>
                  <CardTitle>Acciones</CardTitle>
                  <CardAction>
                    <IconChecklist />
                  </CardAction>
                </CardHeader>
                <CardContent>
                  <ItemGroup>
                    {dashboardActions.map((action) => (
                      <Tooltip key={action.id}>
                        <TooltipTrigger
                          render={
                            <ActionItem
                              action={action}
                              render={<Link href={`/acciones/${action.id}`} />}
                            />
                          }
                        />
                        <TooltipContent>Ver acción</TooltipContent>
                      </Tooltip>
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

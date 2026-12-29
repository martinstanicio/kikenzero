import { IconClipboardCheck, IconEyeSearch, IconFall } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden } from "next/navigation";

import { BirdPyramid } from "@/components/bird-pyramid";
import { BosEvaluationItem } from "@/components/bos/bos-evaluation-item";
import { IncidentItem } from "@/components/incident/incident-item";
import { SeverityCardGroup } from "@/components/severity/severity-card-group";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ItemGroup } from "@/components/ui/item";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { hasPermissions } from "@/lib/permissions";
import { getBosEvaluations } from "@/modules/bos-evaluation/actions/read";
import { getIncidents } from "@/modules/incident/actions/read";
import { getQuickObservations } from "@/modules/quick-observation/actions/read";
import { getSeveritiesWithLatestIncident } from "@/modules/severity/actions/read";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Panel de control general de seguridad e higiene.",
};

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export default async function DashboardPage() {
  if (!(await hasPermissions({ incident: ["read"], severity: ["read"] }))) forbidden();

  const [canReadQuickObservations, canReadBosEvaluations] = await Promise.all([
    hasPermissions({ "quick-observation": ["read"] }),
    hasPermissions({ "bos-evaluation": ["read"] }),
  ]);

  const [severitiesRes, incidentsRes, quickObservationsRes, bosEvaluationsRes] = await Promise.all([
    getSeveritiesWithLatestIncident(),
    getIncidents(),
    canReadQuickObservations
      ? getQuickObservations()
      : Promise.resolve({ success: true, data: [] }),
    canReadBosEvaluations ? getBosEvaluations() : Promise.resolve({ success: true, data: [] }),
  ]);

  const severities = severitiesRes.success ? severitiesRes.data : [];
  const incidents = incidentsRes.success ? incidentsRes.data : [];
  const quickObservations = quickObservationsRes.success ? quickObservationsRes.data : [];
  const activeQuickObservations = quickObservations.filter((observation) => !observation.deletedAt);
  const latestObservationDate = activeQuickObservations.reduce<Date | null>(
    (latest, observation) =>
      !latest || observation.createdAt > latest ? observation.createdAt : latest,
    null,
  );
  const bosEvaluations = bosEvaluationsRes.success ? bosEvaluationsRes.data : [];

  const sevenDaysAgo = Date.now() - SEVEN_DAYS_MS;
  const thirtyDaysAgo = Date.now() - THIRTY_DAYS_MS;
  const recentIncidents = incidents.filter(
    (incident) => incident.incidentDateTime.getTime() >= thirtyDaysAgo,
  );
  const recentBosEvaluations = bosEvaluations.filter(
    (evaluation) => evaluation.evaluationDate.getTime() >= sevenDaysAgo,
  );

  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Panel de control y métricas de seguridad en planta.
        </p>
      </div>

      <SeverityCardGroup
        latestObservationDate={latestObservationDate}
        severities={severities}
        showObservationCard={canReadQuickObservations}
      />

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
              <BirdPyramid
                incidents={incidents}
                quickObservations={quickObservations}
                severities={severities}
              />
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-1 flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Incidentes en los últimos 30 días</CardTitle>
              <CardAction>
                <IconFall />
              </CardAction>
            </CardHeader>
            <CardContent>
              {recentIncidents.length > 0 ? (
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
              ) : (
                <p className="text-sm text-muted-foreground">
                  No hay incidentes en los últimos 30 días.
                </p>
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
                {recentBosEvaluations.length > 0 ? (
                  <ItemGroup>
                    {recentBosEvaluations.map((evaluation) => (
                      <Tooltip key={evaluation.id}>
                        <TooltipTrigger
                          render={
                            <BosEvaluationItem
                              evaluation={evaluation}
                              render={<Link href={`/bos/${evaluation.bosTemplateId}`} />}
                            />
                          }
                        />
                        <TooltipContent>Ver BOS</TooltipContent>
                      </Tooltip>
                    ))}
                  </ItemGroup>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No hay evaluaciones BOS en los últimos 7 días.
                  </p>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}

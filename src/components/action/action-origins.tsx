import Link from "next/link";

import { BosEvaluationItem } from "@/components/bos/bos-evaluation-item";
import { IncidentItem } from "@/components/incident/incident-item";
import { QuickObservationItem } from "@/components/quick-observation/quick-observation-item";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { ActionWithDetails } from "@/modules/action/types";

type ActionOriginsProps = React.ComponentProps<typeof Card> & {
  action: ActionWithDetails;
};

export function ActionOrigins({ action, ...props }: ActionOriginsProps) {
  const incidents = action.incidents;
  const observations = action.quickObservations;
  const bosEvaluations = action.bosEvaluations;

  if (incidents.length === 0 && observations.length === 0 && bosEvaluations.length === 0) {
    return null;
  }

  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle>Eventos de origen</CardTitle>
        <CardDescription>
          Incidentes, observaciones rápidas y evaluaciones BOS vinculados a esta acción.
        </CardDescription>
      </CardHeader>

      <CardContent>
        {incidents.length > 0 && (
          <div className="flex flex-col gap-3">
            <span className="text-xs font-medium text-muted-foreground">Incidentes</span>

            <div className="flex flex-col gap-2">
              {incidents.map((incident) => (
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
            </div>
          </div>
        )}

        {observations.length > 0 && (
          <div className="flex flex-col gap-3">
            <span className="text-xs font-medium text-muted-foreground">Observaciones rápidas</span>

            <div className="flex flex-col gap-2">
              {observations.map((observation) => (
                <Tooltip key={observation.id}>
                  <TooltipTrigger
                    render={
                      <QuickObservationItem
                        observation={observation}
                        render={<Link href={`/observaciones-rapidas/${observation.id}`} />}
                      />
                    }
                  />
                  <TooltipContent>Ver observación rápida</TooltipContent>
                </Tooltip>
              ))}
            </div>
          </div>
        )}

        {bosEvaluations.length > 0 && (
          <div className="flex flex-col gap-3">
            <span className="text-xs font-medium text-muted-foreground">Evaluaciones BOS</span>

            <div className="flex flex-col gap-2">
              {bosEvaluations.map((evaluation) => (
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
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

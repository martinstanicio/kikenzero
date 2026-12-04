import { BosEvaluationItem } from "@/components/bos/bos-evaluation-item";
import { IncidentItem } from "@/components/incident/incident-item";
import { QuickObservationItem } from "@/components/quick-observation/quick-observation-item";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
          Incidentes y observaciones rápidas vinculados a esta acción.
        </CardDescription>
      </CardHeader>

      <CardContent>
        {incidents.length > 0 && (
          <div className="flex flex-col gap-3">
            <span className="text-xs font-medium text-muted-foreground">Incidentes</span>

            <div className="flex flex-col gap-2">
              {incidents.map((incident) => (
                <IncidentItem incident={incident} key={incident.id} />
              ))}
            </div>
          </div>
        )}

        {observations.length > 0 && (
          <div className="flex flex-col gap-3">
            <span className="text-xs font-medium text-muted-foreground">Observaciones rápidas</span>

            <div className="flex flex-col gap-2">
              {observations.map((observation) => (
                <QuickObservationItem key={observation.id} observation={observation} />
              ))}
            </div>
          </div>
        )}

        {bosEvaluations.length > 0 && (
          <div className="flex flex-col gap-3">
            <span className="text-xs font-medium text-muted-foreground">Evaluaciones BOS</span>

            <div className="flex flex-col gap-2">
              {bosEvaluations.map((evaluation) => (
                <BosEvaluationItem evaluation={evaluation} key={evaluation.id} />
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

import { IncidentItem } from "@/components/incident/incident-item";
import { QuickObservationItem } from "@/components/quick-observation/quick-observation-item";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { ActionWithDetails } from "@/modules/action/types";

type ActionOriginsProps = React.ComponentProps<typeof Card> & {
  version: ActionWithDetails["versions"][number];
};

export function ActionOrigins({ version, ...props }: ActionOriginsProps) {
  const incidents = version.incidents
    .map((incident) => {
      const latestIncidentVersion = incident.versions[0];

      if (!latestIncidentVersion) return null;

      return {
        id: incident.id,
        title: latestIncidentVersion.title,
        description: latestIncidentVersion.description,
        involvedEmployees: latestIncidentVersion.involvedEmployees,
        involvedExternalPeople: latestIncidentVersion.involvedExternalPeople,
      };
    })
    .filter((incident) => incident !== null);

  const observations = version.quickObservations;

  if (incidents.length === 0 && observations.length === 0) return null;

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
      </CardContent>
    </Card>
  );
}

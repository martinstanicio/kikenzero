import { IconFall } from "@tabler/icons-react";
import Link from "next/link";

import { IncidentItem } from "@/components/incident/incident-item";
import { ParticipationCard } from "@/components/participation-card";
import type { ExternalPersonParticipation as ExternalPersonParticipationData } from "@/modules/external-person/types";

type ExternalPersonParticipationProps = {
  participation: ExternalPersonParticipationData;
};

export function ExternalPersonParticipation({ participation }: ExternalPersonParticipationProps) {
  const hasAnyParticipation =
    participation.involvedIncidents.length > 0 || participation.witnessIncidents.length > 0;

  if (!hasAnyParticipation) return null;

  return (
    <div className="flex flex-1 flex-col gap-6">
      {participation.involvedIncidents.length > 0 && (
        <ParticipationCard
          icon={<IconFall />}
          items={participation.involvedIncidents}
          renderItem={(incident) => (
            <IncidentItem
              incident={incident}
              render={<Link href={`/incidentes/${incident.code}`} />}
            />
          )}
          title="Incidentes en los que fue involucrado"
          tooltip="Ver incidente"
        />
      )}

      {participation.witnessIncidents.length > 0 && (
        <ParticipationCard
          icon={<IconFall />}
          items={participation.witnessIncidents}
          renderItem={(incident) => (
            <IncidentItem
              incident={incident}
              render={<Link href={`/incidentes/${incident.code}`} />}
            />
          )}
          title="Incidentes en los que fue testigo"
          tooltip="Ver incidente"
        />
      )}
    </div>
  );
}

import { IconChecklist, IconClipboardCheck, IconEyeSearch, IconFall } from "@tabler/icons-react";
import Link from "next/link";
import { Fragment, type ReactElement, type ReactNode } from "react";

import { ActionItem } from "@/components/action/action-item";
import { BosEvaluationItem } from "@/components/bos/bos-evaluation-item";
import { IncidentItem } from "@/components/incident/incident-item";
import { QuickObservationItem } from "@/components/quick-observation/quick-observation-item";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ItemGroup } from "@/components/ui/item";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { EmployeeParticipation as EmployeeParticipationData } from "@/modules/employee/types";

type ParticipationCardProps<T extends { id: number }> = {
  title: string;
  icon: ReactElement;
  tooltip: string;
  items: T[];
  renderItem: (item: T) => ReactElement;
};

function ParticipationCard<T extends { id: number }>({
  title,
  icon,
  tooltip,
  items,
  renderItem,
}: ParticipationCardProps<T>) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardAction>{icon}</CardAction>
      </CardHeader>
      <CardContent>
        <ItemGroup>
          {items.map((item) => (
            <Tooltip key={item.id}>
              <TooltipTrigger render={renderItem(item)} />
              <TooltipContent>{tooltip}</TooltipContent>
            </Tooltip>
          ))}
        </ItemGroup>
      </CardContent>
    </Card>
  );
}

type EmployeeParticipationProps = {
  participation: EmployeeParticipationData;
  introduction?: ReactNode;
  hierarchy?: ReactNode;
};

export function EmployeeParticipation({
  participation,
  introduction,
  hierarchy,
}: EmployeeParticipationProps) {
  const cards: ReactElement[] = [];

  if (participation.involvedIncidents.length > 0) {
    cards.push(
      <ParticipationCard
        icon={<IconFall />}
        items={participation.involvedIncidents}
        key="involved-incidents"
        renderItem={(incident) => (
          <IncidentItem
            incident={incident}
            render={<Link href={`/incidentes/${incident.code}`} />}
          />
        )}
        title="Incidentes en los que fue involucrado"
        tooltip="Ver incidente"
      />,
    );
  }

  if (participation.witnessIncidents.length > 0) {
    cards.push(
      <ParticipationCard
        icon={<IconFall />}
        items={participation.witnessIncidents}
        key="witness-incidents"
        renderItem={(incident) => (
          <IncidentItem
            incident={incident}
            render={<Link href={`/incidentes/${incident.code}`} />}
          />
        )}
        title="Incidentes en los que fue testigo"
        tooltip="Ver incidente"
      />,
    );
  }

  if (participation.managedIncidents.length > 0) {
    cards.push(
      <ParticipationCard
        icon={<IconFall />}
        items={participation.managedIncidents}
        key="managed-incidents"
        renderItem={(incident) => (
          <IncidentItem
            incident={incident}
            render={<Link href={`/incidentes/${incident.code}`} />}
          />
        )}
        title="Incidentes como gerente responsable"
        tooltip="Ver incidente"
      />,
    );
  }

  if (participation.proposedQuickObservations.length > 0) {
    cards.push(
      <ParticipationCard
        icon={<IconEyeSearch />}
        items={participation.proposedQuickObservations}
        key="proposed-observations"
        renderItem={(observation) => (
          <QuickObservationItem
            observation={observation}
            render={<Link href={`/observaciones-rapidas/${observation.id}`} />}
          />
        )}
        title="Observaciones rápidas propuestas"
        tooltip="Ver observación rápida"
      />,
    );
  }

  if (participation.reviewedQuickObservations.length > 0) {
    cards.push(
      <ParticipationCard
        icon={<IconEyeSearch />}
        items={participation.reviewedQuickObservations}
        key="reviewed-observations"
        renderItem={(observation) => (
          <QuickObservationItem
            observation={observation}
            render={<Link href={`/observaciones-rapidas/${observation.id}`} />}
          />
        )}
        title="Observaciones rápidas revisadas"
        tooltip="Ver observación rápida"
      />,
    );
  }

  if (participation.observedBosEvaluations.length > 0) {
    cards.push(
      <ParticipationCard
        icon={<IconClipboardCheck />}
        items={participation.observedBosEvaluations}
        key="observed-bos"
        renderItem={(evaluation) => (
          <BosEvaluationItem
            evaluation={evaluation}
            render={<Link href={`/bos/${evaluation.bosTemplateId}`} />}
          />
        )}
        title="BOS en las que fue evaluado"
        tooltip="Ver BOS"
      />,
    );
  }

  if (participation.evaluatorBosEvaluations.length > 0) {
    cards.push(
      <ParticipationCard
        icon={<IconClipboardCheck />}
        items={participation.evaluatorBosEvaluations}
        key="evaluator-bos"
        renderItem={(evaluation) => (
          <BosEvaluationItem
            evaluation={evaluation}
            render={<Link href={`/bos/${evaluation.bosTemplateId}`} />}
          />
        )}
        title="BOS que evaluó"
        tooltip="Ver BOS"
      />,
    );
  }

  if (participation.responsibleActions.length > 0) {
    cards.push(
      <ParticipationCard
        icon={<IconChecklist />}
        items={participation.responsibleActions}
        key="responsible-actions"
        renderItem={(action) => (
          <ActionItem action={action} render={<Link href={`/acciones/${action.id}`} />} />
        )}
        title="Acciones de las que es responsable"
        tooltip="Ver acción"
      />,
    );
  }

  const leftColumn: ReactNode[] = introduction
    ? [<Fragment key="introduction">{introduction}</Fragment>]
    : [];
  const rightColumn: ReactNode[] = hierarchy
    ? [<Fragment key="hierarchy">{hierarchy}</Fragment>]
    : [];

  for (const card of cards) {
    if (leftColumn.length <= rightColumn.length) {
      leftColumn.push(card);
    } else {
      rightColumn.push(card);
    }
  }

  if (leftColumn.length === 0 && rightColumn.length === 0) return null;

  return (
    <div className="flex gap-6 max-lg:flex-col lg:items-start">
      <div className="flex flex-1 flex-col gap-6">{leftColumn}</div>
      {rightColumn.length > 0 && <div className="flex flex-1 flex-col gap-6">{rightColumn}</div>}
    </div>
  );
}

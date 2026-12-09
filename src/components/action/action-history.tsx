"use client";

import { type Icon, IconHistory, IconPencil, IconPlus } from "@tabler/icons-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace";
import { formatDate, formatDateTime } from "@/lib/datetime";
import type { ActionVersion } from "@/modules/action/types";
import { formatQuickObservationCode } from "@/modules/quick-observation/util";

type ActionHistoryProps = React.ComponentProps<typeof Card> & {
  versions: ActionVersion[];
};

type VersionEvent = {
  kind: "create" | "update";
  label: string;
  icon: Icon;
};

type FieldChange = {
  label: string;
  from: string;
  to: string;
};

function getVersionEvent(previousVersion?: ActionVersion): VersionEvent {
  if (!previousVersion) {
    return {
      kind: "create",
      label: "Creación",
      icon: IconPlus,
    };
  }

  return {
    kind: "update",
    label: "Modificación",
    icon: IconPencil,
  };
}

function formatNames(items: string[]): string {
  if (items.length === 0) return "Ninguno";

  return items.join(", ");
}

function getIncidentLabels(version: ActionVersion): string[] {
  return version.incidents.map((incident) => incident.code);
}

function getFieldChanges(previousVersion: ActionVersion, version: ActionVersion): FieldChange[] {
  const pairs: FieldChange[] = [
    {
      label: "Descripción",
      from: previousVersion.description,
      to: version.description,
    },
    {
      label: "Fecha de vencimiento",
      from: formatDate(previousVersion.dueDate),
      to: formatDate(version.dueDate),
    },
    {
      label: "Responsables",
      from: formatNames(
        previousVersion.responsibles.map((person) => `${person.name} (#${person.username})`),
      ),
      to: formatNames(version.responsibles.map((person) => `${person.name} (#${person.username})`)),
    },
    {
      label: "Incidentes vinculados",
      from: formatNames(getIncidentLabels(previousVersion)),
      to: formatNames(getIncidentLabels(version)),
    },
    {
      label: "Observaciones rápidas vinculadas",
      from: formatNames(
        previousVersion.quickObservations.map((obs) => formatQuickObservationCode(obs.id)),
      ),
      to: formatNames(version.quickObservations.map((obs) => formatQuickObservationCode(obs.id))),
    },
    {
      label: "Evaluaciones BOS vinculadas",
      from: formatNames(
        previousVersion.bosEvaluations.map(
          (bos) => `${bos.bosTemplateVersion.title} (${bos.observed.name})`,
        ),
      ),
      to: formatNames(
        version.bosEvaluations.map(
          (bos) => `${bos.bosTemplateVersion.title} (${bos.observed.name})`,
        ),
      ),
    },
    {
      label: "Archivos adjuntos",
      from: formatNames(previousVersion.attachments.map((file) => file.name)),
      to: formatNames(version.attachments.map((file) => file.name)),
    },
  ];

  return pairs.filter((pair) => pair.from !== pair.to);
}

export function ActionHistory({ versions, ...props }: ActionHistoryProps) {
  const latestVersionId = versions[0]?.id;
  const [openVersionIds, setOpenVersionIds] = useState<number[]>(() =>
    latestVersionId !== undefined ? [latestVersionId] : [],
  );

  useEffect(() => {
    if (latestVersionId === undefined) return;

    setOpenVersionIds((prev) =>
      prev.includes(latestVersionId) ? prev : [...prev, latestVersionId],
    );
  }, [latestVersionId]);

  const handleOpenChange = (versionId: number, nextOpen: boolean) => {
    setOpenVersionIds((prev) => {
      if (nextOpen) return prev.includes(versionId) ? prev : [...prev, versionId];

      return prev.filter((id) => id !== versionId);
    });
  };

  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle>Historial de modificaciones</CardTitle>
        <CardDescription>
          {versions.length} {versions.length === 1 ? "versión registrada" : "versiones registradas"}
        </CardDescription>
      </CardHeader>

      <CardContent>
        {versions.length === 0 ? (
          <Empty className="border">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <IconHistory />
              </EmptyMedia>
              <EmptyTitle>Sin historial</EmptyTitle>
              <EmptyDescription>No hay versiones registradas para esta acción.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <Trace>
            {versions.map((version, index) => {
              const previousVersion = versions[index + 1];
              const versionNumber = versions.length - index;
              const event = getVersionEvent(previousVersion);
              const EventIcon = event.icon;
              const changes =
                event.kind === "update" && previousVersion
                  ? getFieldChanges(previousVersion, version)
                  : [];

              return (
                <TraceCollapsible
                  key={version.id}
                  onOpenChange={(nextOpen) => handleOpenChange(version.id, nextOpen)}
                  open={openVersionIds.includes(version.id)}
                >
                  <TraceCollapsibleTrigger>
                    <TraceLine>
                      <TraceIcon>
                        <EventIcon />
                      </TraceIcon>
                      <TraceTitle>
                        v{versionNumber} · {event.label}
                      </TraceTitle>
                      <TraceDescription>
                        {formatDateTime(new Date(version.updatedAt))}
                      </TraceDescription>
                    </TraceLine>
                  </TraceCollapsibleTrigger>

                  <TraceCollapsibleContent>
                    <div className="flex flex-col gap-2 text-xs">
                      <p>
                        Responsable:{" "}
                        <Link
                          className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
                          href={`/empleados/${version.updater.username}`}
                        >
                          {version.updater.name} (#{version.updater.username})
                        </Link>
                      </p>

                      {event.kind === "create" && (
                        <div className="flex flex-col gap-1">
                          <p className="whitespace-pre-wrap">
                            Descripción:{" "}
                            <span className="text-foreground">{version.description}</span>
                          </p>
                          <p>
                            Responsables:{" "}
                            <span className="text-foreground">
                              {formatNames(
                                version.responsibles.map(
                                  (person) => `${person.name} (#${person.username})`,
                                ),
                              )}
                            </span>
                          </p>
                          {version.incidents.length > 0 && (
                            <p>
                              Incidentes:{" "}
                              <span className="text-foreground">
                                {formatNames(getIncidentLabels(version))}
                              </span>
                            </p>
                          )}
                          {version.quickObservations.length > 0 && (
                            <p>
                              Observaciones rápidas:{" "}
                              <span className="text-foreground">
                                {formatNames(
                                  version.quickObservations.map((obs) =>
                                    formatQuickObservationCode(obs.id),
                                  ),
                                )}
                              </span>
                            </p>
                          )}
                          {version.bosEvaluations.length > 0 && (
                            <p>
                              Evaluaciones BOS:{" "}
                              <span className="text-foreground">
                                {formatNames(
                                  version.bosEvaluations.map(
                                    (bos) =>
                                      `${bos.bosTemplateVersion.title} (${bos.observed.name})`,
                                  ),
                                )}
                              </span>
                            </p>
                          )}
                          {version.attachments.length > 0 && (
                            <p>
                              Archivos adjuntos:{" "}
                              <span className="text-foreground">
                                {formatNames(version.attachments.map((file) => file.name))}
                              </span>
                            </p>
                          )}
                        </div>
                      )}

                      {event.kind === "update" && changes.length > 0 && (
                        <div className="flex flex-col gap-1">
                          {changes.map((change) => (
                            <p key={change.label}>
                              {change.label}: <span className="line-through">{change.from}</span>{" "}
                              &gt; <span className="text-foreground">{change.to}</span>
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  </TraceCollapsibleContent>
                </TraceCollapsible>
              );
            })}
          </Trace>
        )}
      </CardContent>
    </Card>
  );
}

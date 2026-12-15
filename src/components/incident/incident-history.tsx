"use client";

import {
  type Icon,
  IconChevronDown,
  IconHistory,
  IconPencil,
  IconPlus,
  IconRestore,
  IconX,
} from "@tabler/icons-react";
import { cn } from "cn";
import Link from "next/link";
import { useEffect, useState } from "react";

import { IconStack } from "@/components/reui/icon-stack";
import {
  Timeline,
  TimelineContent,
  TimelineDate,
  TimelineHeader,
  TimelineIndicator,
  TimelineItem,
  TimelineSeparator,
  TimelineTitle,
} from "@/components/reui/timeline";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatDate, formatDateTime } from "@/lib/datetime";
import type { IncidentVersion } from "@/modules/incident/types";

type IncidentHistoryProps = React.ComponentProps<typeof Card> & {
  versions: IncidentVersion[];
};

type VersionEvent = {
  kind: "create" | "update" | "deactivate" | "reactivate";
  label: string;
  icon: Icon;
  variant: "default" | "success" | "destructive";
};

type FieldChange = {
  label: string;
  from: string;
  to: string;
};

const INCIDENT_TYPE_LABELS: Record<string, string> = {
  T: "Trauma",
  E: "Ergo",
};

function getVersionEvent(
  version: IncidentVersion,
  previousVersion?: IncidentVersion,
): VersionEvent {
  if (!previousVersion) {
    return {
      kind: "create",
      label: "Creación",
      icon: IconPlus,
      variant: "default",
    };
  }

  if (previousVersion.active && !version.active) {
    return {
      kind: "deactivate",
      label: "Desactivación",
      icon: IconX,
      variant: "destructive",
    };
  }

  if (!previousVersion.active && version.active) {
    return {
      kind: "reactivate",
      label: "Reactivación",
      icon: IconRestore,
      variant: "success",
    };
  }

  return {
    kind: "update",
    label: "Modificación",
    icon: IconPencil,
    variant: "default",
  };
}

function formatBool(value: boolean): string {
  return value ? "Sí" : "No";
}

function formatList(items: { name: string }[]): string {
  if (items.length === 0) return "Ninguno";

  return items.map((item) => item.name).join(", ");
}

function getFieldChanges(
  previousVersion: IncidentVersion,
  version: IncidentVersion,
): FieldChange[] {
  const pairs: { label: string; from: string; to: string }[] = [
    { label: "Código", from: previousVersion.code, to: version.code },
    {
      label: "Tipo",
      from: INCIDENT_TYPE_LABELS[previousVersion.type] ?? previousVersion.type,
      to: INCIDENT_TYPE_LABELS[version.type] ?? version.type,
    },
    {
      label: "Severidad",
      from: previousVersion.severity
        ? `${previousVersion.severity.code} - ${previousVersion.severity.name}`
        : "Sin especificar",
      to: version.severity
        ? `${version.severity.code} - ${version.severity.name}`
        : "Sin especificar",
    },
    {
      label: "Fecha del incidente",
      from: formatDateTime(new Date(previousVersion.incidentDateTime)),
      to: formatDateTime(new Date(version.incidentDateTime)),
    },
    { label: "Descripción", from: previousVersion.description, to: version.description },
    { label: "Departamento", from: previousVersion.department.name, to: version.department.name },
    {
      label: "Área",
      from: previousVersion.area ?? "Sin especificar",
      to: version.area ?? "Sin especificar",
    },
    { label: "Ubicación", from: previousVersion.location, to: version.location },
    {
      label: "Estación de trabajo",
      from: previousVersion.workstationName,
      to: version.workstationName,
    },
    {
      label: "Máquina / Equipo",
      from: previousVersion.machineEquipment,
      to: version.machineEquipment,
    },
    {
      label: "Gerente responsable",
      from: `${previousVersion.manager.name} (#${previousVersion.manager.username})`,
      to: `${version.manager.name} (#${version.manager.username})`,
    },
    {
      label: "Shop Axis",
      from: previousVersion.shopAxis?.name ?? "Sin especificar",
      to: version.shopAxis?.name ?? "Sin especificar",
    },
    {
      label: "Procedimiento de operación",
      from: previousVersion.operationProcedure?.name ?? "Sin especificar",
      to: version.operationProcedure?.name ?? "Sin especificar",
    },
    {
      label: "Clasificación de trabajo",
      from: previousVersion.workClassification?.name ?? "Sin especificar",
      to: version.workClassification?.name ?? "Sin especificar",
    },
    {
      label: "Grado de lesión",
      from: previousVersion.degreeOfInjury?.name ?? "Sin especificar",
      to: version.degreeOfInjury?.name ?? "Sin especificar",
    },
    {
      label: "Rango Yokoten",
      from: previousVersion.yokotenRank?.name ?? "Sin especificar",
      to: version.yokotenRank?.name ?? "Sin especificar",
    },
    {
      label: "Tipo de empleo",
      from: previousVersion.employmentType?.name ?? "Sin especificar",
      to: version.employmentType?.name ?? "Sin especificar",
    },
    {
      label: "Frecuencia de trabajo",
      from: previousVersion.workFrequency?.name ?? "Sin especificar",
      to: version.workFrequency?.name ?? "Sin especificar",
    },
    {
      label: "Tipo de trabajo",
      from: previousVersion.jobType?.name ?? "Sin especificar",
      to: version.jobType?.name ?? "Sin especificar",
    },
    {
      label: "Incidente grabable",
      from: formatBool(previousVersion.isGrabable),
      to: formatBool(version.isGrabable),
    },
    {
      label: "Caso de privacidad",
      from: formatBool(previousVersion.isPrivacyCase),
      to: formatBool(version.isPrivacyCase),
    },
    {
      label: "Fuera de instalaciones",
      from: formatBool(previousVersion.isOffsite),
      to: formatBool(version.isOffsite),
    },
    {
      label: "Empleados involucrados",
      from: formatList(previousVersion.involvedEmployees),
      to: formatList(version.involvedEmployees),
    },
    {
      label: "Empleados testigos",
      from: formatList(previousVersion.witnessEmployees),
      to: formatList(version.witnessEmployees),
    },
    {
      label: "Personas externas involucradas",
      from: formatList(previousVersion.involvedExternalPeople),
      to: formatList(version.involvedExternalPeople),
    },
    {
      label: "Personas externas testigos",
      from: formatList(previousVersion.witnessExternalPeople),
      to: formatList(version.witnessExternalPeople),
    },
    {
      label: "Clasificaciones",
      from: formatList(previousVersion.classifications),
      to: formatList(version.classifications),
    },
    {
      label: "Archivos adjuntos",
      from: formatList(previousVersion.attachments),
      to: formatList(version.attachments),
    },
  ];

  return pairs.filter((pair) => pair.from !== pair.to);
}

export function IncidentHistory({ versions, ...props }: IncidentHistoryProps) {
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
              <IconStack>
                <IconHistory />
              </IconStack>
              <EmptyTitle>Sin historial</EmptyTitle>
              <EmptyDescription>No hay versiones registradas para este incidente.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <Timeline defaultValue={versions.length}>
            {versions.map((version, index) => {
              const previousVersion = versions[index + 1];
              const versionNumber = versions.length - index;
              const event = getVersionEvent(version, previousVersion);
              const EventIcon = event.icon;
              const isOpen = openVersionIds.includes(version.id);
              const changes =
                event.kind === "update" && previousVersion
                  ? getFieldChanges(previousVersion, version)
                  : [];

              return (
                <TimelineItem
                  className="sm:group-data-[orientation=vertical]/timeline:ms-32"
                  key={version.id}
                  step={versionNumber}
                >
                  <TimelineHeader>
                    <TimelineSeparator size="lg" variant={event.variant} />
                    <TimelineDate className="sm:hidden">
                      {formatDateTime(new Date(version.updatedAt))}
                    </TimelineDate>
                    <Tooltip>
                      <TooltipTrigger
                        render={
                          <TimelineDate className="hidden sm:block sm:group-data-[orientation=vertical]/timeline:absolute sm:group-data-[orientation=vertical]/timeline:top-1 sm:group-data-[orientation=vertical]/timeline:-left-32 sm:group-data-[orientation=vertical]/timeline:w-20 sm:group-data-[orientation=vertical]/timeline:text-right">
                            {formatDate(new Date(version.updatedAt))}
                          </TimelineDate>
                        }
                      />
                      <TooltipContent>{formatDateTime(new Date(version.updatedAt))}</TooltipContent>
                    </Tooltip>
                    <Collapsible
                      onOpenChange={(nextOpen) => handleOpenChange(version.id, nextOpen)}
                      open={isOpen}
                    >
                      <CollapsibleTrigger>
                        <span className="flex items-center gap-1.5">
                          <TimelineTitle className="sm:-mt-0.5">
                            v{versionNumber} · {event.label}
                          </TimelineTitle>
                          <IconChevronDown
                            className={cn(
                              "size-3.5 text-muted-foreground transition-transform",
                              isOpen && "rotate-180",
                            )}
                          />
                        </span>
                      </CollapsibleTrigger>

                      <CollapsibleContent>
                        <TimelineContent>
                          <div className="flex flex-col gap-2 pt-2 text-xs">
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
                                <p>
                                  Código: <span className="text-foreground">{version.code}</span>
                                </p>
                                <p>
                                  Tipo:{" "}
                                  <span className="text-foreground">
                                    {INCIDENT_TYPE_LABELS[version.type] ?? version.type}
                                  </span>
                                </p>
                                <p>
                                  Severidad:{" "}
                                  <span className="text-foreground">
                                    {version.severity
                                      ? `${version.severity.code} - ${version.severity.name}`
                                      : "Sin especificar"}
                                  </span>
                                </p>
                                <p>
                                  Fecha del incidente:{" "}
                                  <span className="text-foreground">
                                    {formatDateTime(new Date(version.incidentDateTime))}
                                  </span>
                                </p>
                                <p>
                                  Departamento:{" "}
                                  <span className="text-foreground">{version.department.name}</span>
                                </p>
                                <p>
                                  Ubicación:{" "}
                                  <span className="text-foreground">{version.location}</span>
                                </p>
                                <p>
                                  Gerente responsable:{" "}
                                  <span className="text-foreground">
                                    {version.manager.name} (#{version.manager.username})
                                  </span>
                                </p>
                              </div>
                            )}

                            {event.kind === "update" && changes.length > 0 && (
                              <div className="flex flex-col gap-1">
                                {changes.map((change) => (
                                  <p key={change.label}>
                                    {change.label}:{" "}
                                    <span className="line-through">{change.from}</span> &gt;{" "}
                                    <span className="text-foreground">{change.to}</span>
                                  </p>
                                ))}
                              </div>
                            )}

                            {event.kind === "deactivate" && (
                              <p className="text-destructive">Se desactivó el incidente.</p>
                            )}

                            {event.kind === "reactivate" && (
                              <p className="text-foreground">Se reactivó el incidente.</p>
                            )}
                          </div>
                        </TimelineContent>
                      </CollapsibleContent>
                    </Collapsible>
                    <TimelineIndicator size="lg" variant={event.variant}>
                      <EventIcon className="size-3.5" />
                    </TimelineIndicator>
                  </TimelineHeader>
                </TimelineItem>
              );
            })}
          </Timeline>
        )}
      </CardContent>
    </Card>
  );
}

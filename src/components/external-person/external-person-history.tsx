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
import type { ExternalPersonVersion } from "@/modules/external-person/types";

type ExternalPersonHistoryProps = React.ComponentProps<typeof Card> & {
  versions: ExternalPersonVersion[];
};

type VersionEvent = {
  kind: "create" | "update" | "deactivate" | "reactivate";
  label: string;
  icon: Icon;
  variant: "default" | "success" | "destructive";
};

type FieldChange = {
  label: string;
  from: string | null;
  to: string | null;
};

function getVersionEvent(
  version: ExternalPersonVersion,
  previousVersion?: ExternalPersonVersion,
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

function getFieldChanges(
  previousVersion: ExternalPersonVersion,
  version: ExternalPersonVersion,
): FieldChange[] {
  const fields: { key: "name" | "phone" | "email" | "notes"; label: string }[] = [
    { key: "name", label: "Nombre" },
    { key: "phone", label: "Teléfono" },
    { key: "email", label: "Correo electrónico" },
    { key: "notes", label: "Observaciones" },
  ];

  const changes: FieldChange[] = [];

  for (const field of fields) {
    const from = previousVersion[field.key] ?? null;
    const to = version[field.key] ?? null;

    if (from !== to) {
      changes.push({ label: field.label, from, to });
    }
  }

  return changes;
}

export function ExternalPersonHistory({ versions, ...props }: ExternalPersonHistoryProps) {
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
        <CardTitle>Historial de versiones</CardTitle>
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
              <EmptyDescription>
                No hay versiones registradas para esta persona externa.
              </EmptyDescription>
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
                                  Nombre: <span className="text-foreground">{version.name}</span>
                                </p>
                                <p>
                                  Teléfono:{" "}
                                  <span className="text-foreground">
                                    {version.phone ?? "Sin especificar"}
                                  </span>
                                </p>
                                <p>
                                  Correo electrónico:{" "}
                                  <span className="text-foreground">
                                    {version.email ?? "Sin especificar"}
                                  </span>
                                </p>
                                <p>
                                  Observaciones:{" "}
                                  <span className="text-foreground">
                                    {version.notes ?? "Sin especificar"}
                                  </span>
                                </p>
                              </div>
                            )}

                            {event.kind === "update" && changes.length > 0 && (
                              <div className="flex flex-col gap-1">
                                {changes.map((change) => (
                                  <p key={change.label}>
                                    {change.label}:{" "}
                                    <span className="line-through">
                                      {change.from ?? "Sin especificar"}
                                    </span>{" "}
                                    &gt;{" "}
                                    <span className="text-foreground">
                                      {change.to ?? "Sin especificar"}
                                    </span>
                                  </p>
                                ))}
                              </div>
                            )}

                            {event.kind === "deactivate" && (
                              <p className="text-destructive">Se desactivó la persona externa.</p>
                            )}

                            {event.kind === "reactivate" && (
                              <p className="text-foreground">Se reactivó la persona externa.</p>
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

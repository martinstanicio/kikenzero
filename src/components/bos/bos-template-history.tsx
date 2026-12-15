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
import type { BosTemplateVersion } from "@/modules/bos-template/types";

type BosTemplateHistoryProps = React.ComponentProps<typeof Card> & {
  versions: BosTemplateVersion[];
};

type VersionEvent = {
  kind: "create" | "update" | "deactivate" | "reactivate";
  label: string;
  icon: Icon;
  variant: "default" | "success" | "destructive";
};

function getVersionEvent(
  version: BosTemplateVersion,
  previousVersion?: BosTemplateVersion,
): VersionEvent {
  if (!previousVersion) {
    return { kind: "create", label: "Creación", icon: IconPlus, variant: "default" };
  }

  if (previousVersion.active && !version.active) {
    return { kind: "deactivate", label: "Desactivación", icon: IconX, variant: "destructive" };
  }

  if (!previousVersion.active && version.active) {
    return { kind: "reactivate", label: "Reactivación", icon: IconRestore, variant: "success" };
  }

  return { kind: "update", label: "Modificación", icon: IconPencil, variant: "default" };
}

function formatItems(version: BosTemplateVersion): string {
  return [...version.items]
    .sort((a, b) => a.order - b.order)
    .map((item) => `${item.order}. ${item.criticalBehavior}`)
    .join(" | ");
}

export function BosTemplateHistory({ versions, ...props }: BosTemplateHistoryProps) {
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
              <EmptyDescription>No hay versiones registradas para esta plantilla.</EmptyDescription>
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
                  ? [
                      {
                        label: "Título",
                        from: previousVersion.title,
                        to: version.title,
                      },
                      {
                        label: "Descripción",
                        from: previousVersion.description ?? "Sin especificar",
                        to: version.description ?? "Sin especificar",
                      },
                      {
                        label: "Conductas críticas",
                        from: formatItems(previousVersion),
                        to: formatItems(version),
                      },
                    ].filter((pair) => pair.from !== pair.to)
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
                                  Título: <span className="text-foreground">{version.title}</span>
                                </p>
                                <p>
                                  Conductas:{" "}
                                  <span className="text-foreground">{formatItems(version)}</span>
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
                              <p className="text-destructive">Se desactivó la plantilla BOS.</p>
                            )}

                            {event.kind === "reactivate" && (
                              <p className="text-foreground">Se reactivó la plantilla BOS.</p>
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

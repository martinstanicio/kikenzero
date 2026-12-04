"use client";

import {
  type Icon,
  IconHistory,
  IconPencil,
  IconPlus,
  IconRestore,
  IconX,
} from "@tabler/icons-react";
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
import { formatDateTime } from "@/lib/datetime";
import type { BosTemplateVersion } from "@/modules/bos-template/types";

type BosTemplateHistoryProps = React.ComponentProps<typeof Card> & {
  versions: BosTemplateVersion[];
};

type VersionEvent = {
  kind: "create" | "update" | "deactivate" | "reactivate";
  label: string;
  icon: Icon;
  status?: "error";
};

function getVersionEvent(
  version: BosTemplateVersion,
  previousVersion?: BosTemplateVersion,
): VersionEvent {
  if (!previousVersion) {
    return { kind: "create", label: "Creación", icon: IconPlus };
  }

  if (previousVersion.active && !version.active) {
    return { kind: "deactivate", label: "Desactivación", icon: IconX, status: "error" };
  }

  if (!previousVersion.active && version.active) {
    return { kind: "reactivate", label: "Reactivación", icon: IconRestore };
  }

  return { kind: "update", label: "Modificación", icon: IconPencil };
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
              <EmptyMedia variant="icon">
                <IconHistory />
              </EmptyMedia>
              <EmptyTitle>Sin historial</EmptyTitle>
              <EmptyDescription>No hay versiones registradas para esta plantilla.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <Trace>
            {versions.map((version, index) => {
              const previousVersion = versions[index + 1];
              const versionNumber = versions.length - index;
              const event = getVersionEvent(version, previousVersion);
              const EventIcon = event.icon;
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
                <TraceCollapsible
                  key={version.id}
                  onOpenChange={(nextOpen) => handleOpenChange(version.id, nextOpen)}
                  open={openVersionIds.includes(version.id)}
                >
                  <TraceCollapsibleTrigger>
                    <TraceLine status={event.status}>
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
                              {change.label}: <span className="line-through">{change.from}</span>{" "}
                              &gt; <span className="text-foreground">{change.to}</span>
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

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
import type { ExternalPersonVersion } from "@/modules/external-person/types";

type ExternalPersonHistoryProps = React.ComponentProps<typeof Card> & {
  versions: ExternalPersonVersion[];
};

type VersionEvent = {
  kind: "create" | "update" | "deactivate" | "reactivate";
  label: string;
  icon: Icon;
  status?: "error";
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
    };
  }

  if (previousVersion.active && !version.active) {
    return {
      kind: "deactivate",
      label: "Desactivación",
      icon: IconX,
      status: "error",
    };
  }

  if (!previousVersion.active && version.active) {
    return {
      kind: "reactivate",
      label: "Reactivación",
      icon: IconRestore,
    };
  }

  return {
    kind: "update",
    label: "Modificación",
    icon: IconPencil,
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
              <EmptyMedia variant="icon">
                <IconHistory />
              </EmptyMedia>
              <EmptyTitle>Sin historial</EmptyTitle>
              <EmptyDescription>
                No hay versiones registradas para esta persona externa.
              </EmptyDescription>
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
                  ? getFieldChanges(previousVersion, version)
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

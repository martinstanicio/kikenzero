"use client";

import {
  type Icon,
  IconCheck,
  IconFile,
  IconHistory,
  IconPlus,
  IconSend,
  IconX,
} from "@tabler/icons-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@/components/ui/attachment";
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
import { getActionStatusLabel, isActionStatus } from "@/modules/action/presentation";
import type { ActionStatus, ActionWithDetails } from "@/modules/action/types";

type ActionStateHistoryProps = React.ComponentProps<typeof Card> & {
  states: ActionWithDetails["states"];
};

type StateEvent = {
  icon: Icon;
  label: string;
  status?: "error";
};

const STATE_ICONS: Record<ActionStatus, { icon: Icon; status?: "error" }> = {
  abierta: { icon: IconPlus },
  en_revision: { icon: IconSend },
  rechazada: { icon: IconX, status: "error" },
  aprobada: { icon: IconCheck },
};

function getStateEvent(state: string): StateEvent {
  if (!isActionStatus(state)) {
    return {
      icon: IconHistory,
      label: state,
    };
  }

  return {
    icon: STATE_ICONS[state].icon,
    label: getActionStatusLabel(state),
    status: STATE_ICONS[state].status,
  };
}

export function ActionStateHistory({ states, ...props }: ActionStateHistoryProps) {
  const latestStateId = states[0]?.id;
  const [openStateIds, setOpenStateIds] = useState<number[]>(() =>
    latestStateId !== undefined ? [latestStateId] : [],
  );

  useEffect(() => {
    if (latestStateId === undefined) return;

    setOpenStateIds((prev) => (prev.includes(latestStateId) ? prev : [...prev, latestStateId]));
  }, [latestStateId]);

  const handleOpenChange = (stateId: number, nextOpen: boolean) => {
    setOpenStateIds((prev) => {
      if (nextOpen) return prev.includes(stateId) ? prev : [...prev, stateId];

      return prev.filter((id) => id !== stateId);
    });
  };

  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle>Historial de estados</CardTitle>
        <CardDescription>
          {states.length} {states.length === 1 ? "estado registrado" : "estados registrados"}
        </CardDescription>
      </CardHeader>

      <CardContent>
        {states.length === 0 ? (
          <Empty className="border">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <IconHistory />
              </EmptyMedia>
              <EmptyTitle>Sin historial</EmptyTitle>
              <EmptyDescription>No hay estados registrados para esta acción.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <Trace>
            {states.map((stateEntry) => {
              const event = getStateEvent(stateEntry.state);
              const EventIcon = event.icon;

              return (
                <TraceCollapsible
                  key={stateEntry.id}
                  onOpenChange={(nextOpen) => handleOpenChange(stateEntry.id, nextOpen)}
                  open={openStateIds.includes(stateEntry.id)}
                >
                  <TraceCollapsibleTrigger>
                    <TraceLine status={event.status}>
                      <TraceIcon>
                        <EventIcon />
                      </TraceIcon>
                      <TraceTitle>{event.label}</TraceTitle>
                      <TraceDescription>
                        {formatDateTime(new Date(stateEntry.updatedAt))}
                      </TraceDescription>
                    </TraceLine>
                  </TraceCollapsibleTrigger>

                  <TraceCollapsibleContent>
                    <div className="flex flex-col gap-2 text-xs">
                      <p>
                        Responsable:{" "}
                        <Link
                          className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
                          href={`/empleados/${stateEntry.updater.username}`}
                        >
                          {stateEntry.updater.name} (#{stateEntry.updater.username})
                        </Link>
                      </p>

                      {stateEntry.notes && (
                        <p className="whitespace-pre-wrap">
                          Observaciones: <span className="text-foreground">{stateEntry.notes}</span>
                        </p>
                      )}

                      {stateEntry.attachments.length > 0 && (
                        <div className="flex flex-col gap-1.5 pt-1">
                          <span>Archivos adjuntos:</span>
                          <div className="flex flex-wrap gap-2">
                            {stateEntry.attachments.map((file) => (
                              <Attachment key={file.id} size="sm">
                                <AttachmentMedia variant="icon">
                                  <IconFile />
                                </AttachmentMedia>
                                <AttachmentContent>
                                  <AttachmentTitle>{file.name}</AttachmentTitle>
                                  {file.mimeType && (
                                    <AttachmentDescription>{file.mimeType}</AttachmentDescription>
                                  )}
                                </AttachmentContent>
                              </Attachment>
                            ))}
                          </div>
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

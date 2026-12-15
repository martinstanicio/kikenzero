"use client";

import {
  type Icon,
  IconCheck,
  IconChevronDown,
  IconFile,
  IconHistory,
  IconPlus,
  IconSend,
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
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@/components/ui/attachment";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatDate, formatDateTime } from "@/lib/datetime";
import { getActionStatusLabel, isActionStatus } from "@/modules/action/presentation";
import type { ActionState, ActionStatus } from "@/modules/action/types";

type ActionStateHistoryProps = React.ComponentProps<typeof Card> & {
  states: ActionState[];
};

type TimelineVariant = "default" | "success" | "destructive" | "warning" | "info";

type StateEvent = {
  icon: Icon;
  label: string;
  variant: TimelineVariant;
};

const STATE_ICONS: Record<ActionStatus, { icon: Icon; variant: TimelineVariant }> = {
  abierta: { icon: IconPlus, variant: "warning" },
  en_revision: { icon: IconSend, variant: "info" },
  rechazada: { icon: IconX, variant: "destructive" },
  aprobada: { icon: IconCheck, variant: "success" },
};

function getStateEvent(state: string): StateEvent {
  if (!isActionStatus(state)) {
    return {
      icon: IconHistory,
      label: state,
      variant: "default",
    };
  }

  return {
    icon: STATE_ICONS[state].icon,
    label: getActionStatusLabel(state),
    variant: STATE_ICONS[state].variant,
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
              <IconStack>
                <IconHistory />
              </IconStack>
              <EmptyTitle>Sin historial</EmptyTitle>
              <EmptyDescription>No hay estados registrados para esta acción.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <Timeline defaultValue={states.length}>
            {states.map((stateEntry, index) => {
              const event = getStateEvent(stateEntry.state);
              const EventIcon = event.icon;
              const isOpen = openStateIds.includes(stateEntry.id);

              return (
                <TimelineItem
                  className="sm:group-data-[orientation=vertical]/timeline:ms-32"
                  key={stateEntry.id}
                  step={states.length - index}
                >
                  <TimelineHeader>
                    <TimelineSeparator size="lg" variant={event.variant} />
                    <TimelineDate className="sm:hidden">
                      {formatDateTime(new Date(stateEntry.updatedAt))}
                    </TimelineDate>
                    <Tooltip>
                      <TooltipTrigger
                        render={
                          <TimelineDate className="hidden sm:block sm:group-data-[orientation=vertical]/timeline:absolute sm:group-data-[orientation=vertical]/timeline:top-1 sm:group-data-[orientation=vertical]/timeline:-left-32 sm:group-data-[orientation=vertical]/timeline:w-20 sm:group-data-[orientation=vertical]/timeline:text-right">
                            {formatDate(new Date(stateEntry.updatedAt))}
                          </TimelineDate>
                        }
                      />
                      <TooltipContent>
                        {formatDateTime(new Date(stateEntry.updatedAt))}
                      </TooltipContent>
                    </Tooltip>
                    <Collapsible
                      onOpenChange={(nextOpen) => handleOpenChange(stateEntry.id, nextOpen)}
                      open={isOpen}
                    >
                      <CollapsibleTrigger>
                        <span className="flex items-center gap-1.5">
                          <TimelineTitle className="sm:-mt-0.5">{event.label}</TimelineTitle>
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
                                href={`/empleados/${stateEntry.updater.username}`}
                              >
                                {stateEntry.updater.name} (#{stateEntry.updater.username})
                              </Link>
                            </p>

                            {stateEntry.notes && (
                              <p className="whitespace-pre-wrap">
                                Observaciones:{" "}
                                <span className="text-foreground">{stateEntry.notes}</span>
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
                                          <AttachmentDescription>
                                            {file.mimeType}
                                          </AttachmentDescription>
                                        )}
                                      </AttachmentContent>
                                    </Attachment>
                                  ))}
                                </div>
                              </div>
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

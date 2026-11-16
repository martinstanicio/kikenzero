import { IconCalendar, IconFall } from "@tabler/icons-react";
import { cn } from "cn";
import { differenceInCalendarDays } from "date-fns";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatDate } from "@/lib/datetime";
import { SeverityWithLatestIncident } from "@/modules/incident/types";

export type SeverityCardProps = React.ComponentProps<typeof Card> & {
  severity: SeverityWithLatestIncident;
};

export function SeverityCard({ className, severity, ...props }: SeverityCardProps) {
  const latestIncident = severity.incidents[0];
  const daysSince = latestIncident
    ? Math.max(0, differenceInCalendarDays(new Date(), new Date(latestIncident.incidentDateTime)))
    : null;

  return (
    <Card className={cn("flex flex-col justify-between", className)} size="sm" {...props}>
      <CardHeader>
        <CardTitle className="text-sm">Días sin incidentes</CardTitle>
        <CardAction>
          <Badge variant={severity.color as React.ComponentProps<typeof Badge>["variant"]}>
            {severity.name}
          </Badge>
        </CardAction>
      </CardHeader>

      <CardContent>
        <div className="text-3xl font-bold tracking-tight">
          {daysSince !== null
            ? `${daysSince} ${daysSince === 1 ? "día" : "días"}`
            : "Sin incidentes"}
        </div>
        <p className="text-xs text-muted-foreground">
          {latestIncident ? "desde el último evento" : "Sin incidentes registrados"}
        </p>
      </CardContent>

      <CardFooter className="border-t">
        <div className="flex w-full items-center gap-1.5 text-xs text-muted-foreground">
          <IconCalendar className="size-3.5 shrink-0" />
          <span>
            {latestIncident
              ? formatDate(new Date(latestIncident.incidentDateTime))
              : "Sin incidentes"}
          </span>
        </div>

        {latestIncident && (
          <Tooltip>
            <TooltipTrigger>
              <Button
                nativeButton={false}
                render={<Link href={`/incidentes/${latestIncident.title}`} />}
                size="icon-sm"
                variant={severity.color as React.ComponentProps<typeof Button>["variant"]}
              >
                <IconFall />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Ver incidente {latestIncident.title}</TooltipContent>
          </Tooltip>
        )}
      </CardFooter>
    </Card>
  );
}

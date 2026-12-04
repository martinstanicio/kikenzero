import { cn } from "cn";
import { differenceInCalendarDays } from "date-fns";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SeverityWithLatestIncident } from "@/modules/severity/types";

export type SeverityCardProps = React.ComponentProps<typeof Card> & {
  severity: SeverityWithLatestIncident;
};

export function SeverityCard({ className, severity, ...props }: SeverityCardProps) {
  const latestIncident = severity.incidents[0];
  const daysSince = latestIncident
    ? Math.max(0, differenceInCalendarDays(new Date(), new Date(latestIncident.incidentDateTime)))
    : null;

  const card = (
    <Card
      className={cn(latestIncident ? "justify-between" : "justify-start", className)}
      size="sm"
      {...props}
    >
      <CardHeader>
        <CardTitle className="truncate">{severity.name}</CardTitle>
        <CardAction>
          <Badge variant={severity.color as React.ComponentProps<typeof Badge>["variant"]}>
            {severity.code}
          </Badge>
        </CardAction>
      </CardHeader>

      {/* oxlint-disable-next-line shadcn/no-restyle */}
      <CardContent className="gap-0">
        <span className="text-2xl font-bold tracking-tight">
          {daysSince !== null
            ? `${daysSince} ${daysSince === 1 ? "día" : "días"}`
            : "Sin incidentes"}
        </span>
        {latestIncident && (
          <span className="text-xs text-muted-foreground">desde el último evento</span>
        )}
      </CardContent>
    </Card>
  );

  if (!latestIncident) return card;

  return <Link href={`/incidentes/${latestIncident.code}`}>{card}</Link>;
}

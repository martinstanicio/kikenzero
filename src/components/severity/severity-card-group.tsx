import { cn } from "cn";
import { differenceInCalendarDays } from "date-fns";

import { SeverityCard } from "@/components/severity/severity-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SeverityWithLatestIncident } from "@/modules/severity/types";

export type SeverityCardGroupProps = React.ComponentProps<"div"> & {
  severities: SeverityWithLatestIncident[];
  latestObservationDate?: Date | null;
  showObservationCard?: boolean;
};

export async function SeverityCardGroup({
  severities,
  latestObservationDate = null,
  showObservationCard = false,
  className,
  ...props
}: SeverityCardGroupProps) {
  if (severities.length === 0 && !showObservationCard) return null;

  const observationDaysSince = latestObservationDate
    ? Math.max(0, differenceInCalendarDays(new Date(), new Date(latestObservationDate)))
    : null;

  return (
    <div
      className={cn("grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4", className)}
      {...props}
    >
      {severities.map((severity) => (
        <SeverityCard key={severity.id} severity={severity} />
      ))}

      {showObservationCard && (
        <Card className={latestObservationDate ? "justify-between" : "justify-start"} size="sm">
          <CardHeader>
            <CardTitle className="truncate">Observaciones rápidas</CardTitle>
            <CardAction>
              <Badge variant={latestObservationDate ? "info" : "outline"}>OBS</Badge>
            </CardAction>
          </CardHeader>

          {/* oxlint-disable-next-line shadcn/no-restyle */}
          <CardContent className="gap-0">
            <span className="text-2xl font-bold tracking-tight">
              {observationDaysSince !== null
                ? `${observationDaysSince} ${observationDaysSince === 1 ? "día" : "días"}`
                : "Sin observaciones"}
            </span>
            {latestObservationDate && (
              <span className="text-xs text-muted-foreground">desde la última observación</span>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

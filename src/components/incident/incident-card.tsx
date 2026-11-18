import { IconArrowRight, IconBuilding, IconCalendar, IconUser } from "@tabler/icons-react";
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
import { IncidentWithCreatorDepartmentSeverity } from "@/modules/incident/types";

export type IncidentCardProps = React.ComponentProps<typeof Card> & {
  incident: IncidentWithCreatorDepartmentSeverity;
};

export function IncidentCard({ incident, ...props }: IncidentCardProps) {
  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle className="truncate">{incident.title}</CardTitle>
        {incident.severity && (
          <CardAction>
            <Tooltip>
              <TooltipTrigger>
                <Badge
                  variant={incident.severity.color as React.ComponentProps<typeof Badge>["variant"]}
                >
                  {incident.severity.code}
                </Badge>
              </TooltipTrigger>
              <TooltipContent>{incident.severity.name}</TooltipContent>
            </Tooltip>
          </CardAction>
        )}
      </CardHeader>

      <CardContent className="flex-1">
        <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
          {incident.description}
        </p>
      </CardContent>

      <CardFooter className="flex flex-col gap-4 border-t">
        <div className="flex w-full flex-wrap gap-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <IconCalendar className="size-3.5 shrink-0" />
            <span>{formatDate(incident.incidentDateTime)}</span>
          </div>

          <div className="flex items-center gap-1">
            <IconBuilding className="size-3.5 shrink-0" />
            <span>{incident.department.name}</span>
          </div>

          {incident.creator && (
            <div className="flex items-center gap-1">
              <IconUser className="size-3.5 shrink-0" />
              <span>Registrado por {incident.creator.name}</span>
            </div>
          )}
        </div>

        <Button
          className="w-full"
          nativeButton={false}
          render={<Link href={`/incidentes/${incident.title}`} />}
          size="sm"
          variant="outline"
        >
          <span>Ver detalle</span>
          <IconArrowRight />
        </Button>
      </CardFooter>
    </Card>
  );
}

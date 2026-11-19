import { IconArrowRight, IconBuilding, IconMapPin, IconPencil } from "@tabler/icons-react";
import Link from "next/link";

import { AvatarGroup, AvatarGroupCount } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Blobatar } from "@/components/ui/blobatar";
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
import { User } from "@/components/user";
import { formatDateTime } from "@/lib/datetime";
import { type User as UserData } from "@/lib/types";
import { IncidentWithCreatorDepartmentInvolvedPeopleSeverity } from "@/modules/incident/types";

export type IncidentCardProps = React.ComponentProps<typeof Card> & {
  incident: IncidentWithCreatorDepartmentInvolvedPeopleSeverity;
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

        <div className="flex w-full flex-wrap gap-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <IconBuilding className="size-3.5 shrink-0" />
            <span>{incident.department.name}</span>
          </div>

          {incident.area && (
            <div className="flex items-center gap-1">
              <IconMapPin className="size-3.5 shrink-0" />
              <span>{incident.area}</span>
            </div>
          )}
        </div>

        {incident.involvedEmployees.length + incident.involvedExternalPeople.length > 0 && (
          <AvatarGroup>
            {incident.involvedEmployees.map((employee) => (
              <Tooltip key={employee.id}>
                <TooltipTrigger>
                  <Blobatar name={employee.email} src={employee.image || undefined} />
                </TooltipTrigger>
                <TooltipContent>{employee.name}</TooltipContent>
              </Tooltip>
            ))}

            {incident.involvedExternalPeople.length > 0 && (
              <Tooltip>
                <TooltipTrigger>
                  <AvatarGroupCount>{incident.involvedExternalPeople.length}</AvatarGroupCount>
                </TooltipTrigger>
                <TooltipContent>
                  {incident.involvedExternalPeople.length > 1
                    ? `${incident.involvedExternalPeople.length} personas externas involucradas`
                    : "Una persona externa involucrada"}
                </TooltipContent>
              </Tooltip>
            )}
          </AvatarGroup>
        )}
      </CardContent>

      <CardFooter className="flex flex-col gap-4 border-t">
        {incident.creator && (
          <div className="flex w-full flex-col gap-2">
            <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
              <IconPencil className="size-4" />
              Registrado el {formatDateTime(incident.createdAt)} por:
            </span>
            <User user={incident.creator as unknown as UserData} />
          </div>
        )}

        <Button
          className="w-full"
          nativeButton={false}
          render={<Link href={`/incidentes/${incident.title}`} />}
          size="sm"
          variant="secondary"
        >
          <span>Ver detalle</span>
          <IconArrowRight />
        </Button>
      </CardFooter>
    </Card>
  );
}

import { IconArrowRight, IconBuilding, IconMapPin, IconPencil } from "@tabler/icons-react";
import Link from "next/link";

import { EmployeeItem } from "@/components/employee/employee-item";
import { Badge } from "@/components/reui/badge";
import { AvatarGroup, AvatarGroupCount } from "@/components/ui/avatar";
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
import { formatDateTime } from "@/lib/datetime";
import { IncidentWithCreatorDepartmentInvolvedPeopleSeverity } from "@/modules/incident/types";

export type IncidentCardProps = React.ComponentProps<typeof Card> & {
  incident: IncidentWithCreatorDepartmentInvolvedPeopleSeverity;
};

export function IncidentCard({ incident, ...props }: IncidentCardProps) {
  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle className="truncate">{incident.code}</CardTitle>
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
                <TooltipTrigger
                  render={
                    employee.username ? (
                      <Link href={`/empleados/${employee.username}`} />
                    ) : undefined
                  }
                >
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
        {incident.updater && (
          <div className="flex w-full flex-col gap-2">
            <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
              <IconPencil className="size-4" />
              Actualizado el {formatDateTime(incident.updatedAt)} por:
            </span>
            <Tooltip>
              <TooltipTrigger
                render={
                  <EmployeeItem
                    employee={incident.updater}
                    render={
                      incident.updater.username ? (
                        <Link href={`/empleados/${incident.updater.username}`} />
                      ) : undefined
                    }
                  />
                }
              />
              <TooltipContent>Ver empleado</TooltipContent>
            </Tooltip>
          </div>
        )}

        <Button
          className="w-full"
          nativeButton={false}
          render={<Link href={`/incidentes/${incident.code}`} />}
          variant="secondary"
        >
          <span>Ver detalle</span>
          <IconArrowRight />
        </Button>
      </CardFooter>
    </Card>
  );
}

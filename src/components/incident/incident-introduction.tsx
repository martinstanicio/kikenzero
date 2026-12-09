import { IconBuilding, IconCalendar, IconMapPin, IconPencil } from "@tabler/icons-react";
import Link from "next/link";

import { EmployeeItem } from "@/components/employee/employee-item";
import { Badge } from "@/components/reui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatDateTime } from "@/lib/datetime";
import { IncidentWithDetails } from "@/modules/incident/types";

type IncidentIntroductionProps = React.ComponentProps<typeof Card> & {
  incident: IncidentWithDetails;
};

export function IncidentIntroduction({ incident, ...props }: IncidentIntroductionProps) {
  const items = [
    {
      title: "Fecha del incidente",
      icon: IconCalendar,
      content: formatDateTime(incident.incidentDateTime),
    },
    {
      title: "Área",
      icon: IconBuilding,
      content: incident.area,
    },
    {
      title: "Departamento",
      icon: IconBuilding,
      content: incident.department.name,
    },
    {
      title: "Ubicación",
      icon: IconMapPin,
      content: incident.location,
    },
  ];

  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle className="tracking-tight">{incident.code}</CardTitle>

        <CardAction className="flex flex-wrap gap-1">
          {!incident.active && <Badge variant="destructive">Desactivado</Badge>}
          {incident.severity && (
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
          )}
          {incident.isPrivacyCase && <Badge variant="destructive">Caso de privacidad</Badge>}
          {incident.isGrabable && <Badge variant="secondary">Incidente grabable</Badge>}
          {incident.isOffsite && <Badge variant="secondary">Offsite</Badge>}
        </CardAction>
      </CardHeader>

      <CardContent>
        <CardDescription>{incident.description}</CardDescription>

        <ItemGroup>
          {items.map((item) => (
            <Item key={item.title} size="sm">
              <ItemMedia variant="icon">
                <item.icon />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>{item.title}</ItemTitle>
                <ItemDescription>{item.content}</ItemDescription>
              </ItemContent>
            </Item>
          ))}
        </ItemGroup>

        {incident.classifications.length > 0 && (
          <div className="flex flex-col gap-3">
            <span className="text-xs font-medium text-muted-foreground">Clasificaciones</span>

            <div className="flex flex-wrap gap-2">
              {incident.classifications.map((classification) => (
                <Badge key={classification.id} variant="secondary">
                  {classification.name}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex-col items-stretch gap-4 border-t">
        {incident.updater && (
          <div className="flex flex-col gap-2">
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
      </CardFooter>
    </Card>
  );
}

import { IconAlertCircle, IconArrowRight } from "@tabler/icons-react";
import Link from "next/link";

import { AvatarGroup, AvatarGroupCount } from "@/components/ui/avatar";
import { Blobatar } from "@/components/ui/blobatar";
import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { EmployeeWithDetails } from "@/modules/employee/types";
import type { Incident } from "@/modules/incident/types";

type IncidentItemEmployee = Pick<EmployeeWithDetails, "id" | "email" | "image" | "name">;

export type IncidentItemData = Pick<Incident, "description" | "id" | "title"> & {
  involvedEmployees: IncidentItemEmployee[];
  involvedExternalPeople: { id: number }[];
};

export type IncidentItemProps = React.ComponentProps<typeof Item> & {
  incident: IncidentItemData;
  showActions?: boolean;
  showTooltips?: boolean;
};

export function IncidentItem({
  incident,
  showActions = true,
  showTooltips = true,
  ...props
}: IncidentItemProps) {
  const externalPeopleCount = incident.involvedExternalPeople.length;
  const hasInvolvedPeople = incident.involvedEmployees.length > 0 || externalPeopleCount > 0;

  return (
    <Item size="xs" variant="outline" {...props}>
      <ItemContent>
        <ItemTitle className="block">{incident.title}</ItemTitle>
        <ItemDescription className="line-clamp-2">{incident.description}</ItemDescription>
      </ItemContent>
      <ItemMedia>
        {hasInvolvedPeople ? (
          <AvatarGroup
            aria-label={[
              ...incident.involvedEmployees.map((employee) => employee.name),
              externalPeopleCount > 0 ? `${externalPeopleCount} personas externas` : "",
            ]
              .filter(Boolean)
              .join(", ")}
            role="group"
          >
            {incident.involvedEmployees.map((employee) =>
              showTooltips ? (
                <Tooltip key={employee.id}>
                  <TooltipTrigger>
                    <Blobatar
                      blobatar={{ title: employee.name }}
                      name={employee.email}
                      src={employee.image || undefined}
                    />
                  </TooltipTrigger>
                  <TooltipContent>{employee.name}</TooltipContent>
                </Tooltip>
              ) : (
                <Blobatar
                  key={employee.id}
                  blobatar={{ title: employee.name }}
                  name={employee.email}
                  src={employee.image || undefined}
                />
              ),
            )}
            {externalPeopleCount > 0 &&
              (showTooltips ? (
                <Tooltip>
                  <TooltipTrigger>
                    <AvatarGroupCount>{externalPeopleCount}</AvatarGroupCount>
                  </TooltipTrigger>
                  <TooltipContent>
                    {externalPeopleCount > 1
                      ? `${externalPeopleCount} personas externas involucradas`
                      : "Una persona externa involucrada"}
                  </TooltipContent>
                </Tooltip>
              ) : (
                <AvatarGroupCount>{externalPeopleCount}</AvatarGroupCount>
              ))}
          </AvatarGroup>
        ) : (
          <IconAlertCircle aria-hidden="true" className="size-4" />
        )}
      </ItemMedia>
      {showActions && (
        <ItemActions>
          <Button
            aria-label="Ver detalle del incidente"
            nativeButton={false}
            render={<Link href={`/incidentes/${incident.title}`} />}
            size="icon"
            variant="outline"
          >
            <IconArrowRight />
          </Button>
        </ItemActions>
      )}
    </Item>
  );
}

import { IconEyeSearch } from "@tabler/icons-react";
import Link from "next/link";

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
import type { QuickObservation } from "@/modules/quick-observation/types";

type QuickObservationItemCreator = Pick<EmployeeWithDetails, "email" | "image" | "name">;

export type QuickObservationItemData = Pick<QuickObservation, "code" | "description" | "id"> & {
  creator: QuickObservationItemCreator;
};

export type QuickObservationItemProps = React.ComponentProps<typeof Item> & {
  observation: QuickObservationItemData;
  showActions?: boolean;
  showTooltips?: boolean;
};

export function QuickObservationItem({
  observation,
  showActions = true,
  showTooltips = true,
  ...props
}: QuickObservationItemProps) {
  return (
    <Item variant="outline" {...props}>
      <ItemMedia>
        {showTooltips ? (
          <Tooltip>
            <TooltipTrigger>
              <Blobatar
                name={observation.creator.email}
                src={observation.creator.image || undefined}
              />
            </TooltipTrigger>
            <TooltipContent>Registrado por {observation.creator.name}</TooltipContent>
          </Tooltip>
        ) : (
          <Blobatar name={observation.creator.email} src={observation.creator.image || undefined} />
        )}
      </ItemMedia>

      <ItemContent>
        <ItemTitle>{observation.code}</ItemTitle>
        <ItemDescription className="line-clamp-2">{observation.description}</ItemDescription>
      </ItemContent>

      {showActions && (
        <ItemActions>
          {showTooltips ? (
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    aria-label="Ver observación rápida"
                    nativeButton={false}
                    render={<Link href={`/observaciones-rapidas/${observation.code}`} />}
                    size="icon"
                    variant="outline"
                  >
                    <IconEyeSearch />
                  </Button>
                }
              />
              <TooltipContent>Ver observación rápida</TooltipContent>
            </Tooltip>
          ) : (
            <Button
              aria-label="Ver observación rápida"
              nativeButton={false}
              render={<Link href={`/observaciones-rapidas/${observation.code}`} />}
              size="icon"
              variant="outline"
            >
              <IconEyeSearch />
            </Button>
          )}
        </ItemActions>
      )}
    </Item>
  );
}

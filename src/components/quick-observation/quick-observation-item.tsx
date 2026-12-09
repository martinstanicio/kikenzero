import { Blobatar } from "@/components/ui/blobatar";
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { EmployeeWithDetails } from "@/modules/employee/types";
import type { QuickObservation } from "@/modules/quick-observation/types";
import { formatQuickObservationCode } from "@/modules/quick-observation/util";

type QuickObservationItemCreator = Pick<EmployeeWithDetails, "email" | "image" | "name">;

export type QuickObservationItemData = Pick<QuickObservation, "description" | "id"> & {
  creator: QuickObservationItemCreator;
};

export type QuickObservationItemProps = React.ComponentProps<typeof Item> & {
  observation: QuickObservationItemData;
  showTooltips?: boolean;
};

export function QuickObservationItem({
  observation,
  showTooltips = true,
  ...props
}: QuickObservationItemProps) {
  return (
    <Item variant="outline" {...props}>
      <ItemMedia>
        {showTooltips ? (
          <Tooltip>
            <TooltipTrigger render={<span />}>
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
        <ItemTitle>{formatQuickObservationCode(observation.id)}</ItemTitle>
        <ItemDescription className="line-clamp-2">{observation.description}</ItemDescription>
      </ItemContent>
    </Item>
  );
}

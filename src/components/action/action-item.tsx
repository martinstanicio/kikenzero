import { Blobatar } from "@/components/ui/blobatar";
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { ActionListItem } from "@/modules/action/types";

export type ActionItemData = Pick<ActionListItem, "code" | "description" | "id" | "stateUpdater">;

export type ActionItemProps = React.ComponentProps<typeof Item> & {
  action: ActionItemData;
  showTooltips?: boolean;
};

export function ActionItem({ action, showTooltips = true, ...props }: ActionItemProps) {
  const blobatar = (
    <Blobatar name={action.stateUpdater.email} src={action.stateUpdater.image || undefined} />
  );

  return (
    <Item variant="outline" {...props}>
      <ItemMedia>
        {showTooltips ? (
          <Tooltip>
            <TooltipTrigger render={<span />}>{blobatar}</TooltipTrigger>
            <TooltipContent>Enviado por {action.stateUpdater.name}</TooltipContent>
          </Tooltip>
        ) : (
          blobatar
        )}
      </ItemMedia>

      <ItemContent>
        <ItemTitle>{action.code}</ItemTitle>
        <ItemDescription className="line-clamp-2">{action.description}</ItemDescription>
      </ItemContent>
    </Item>
  );
}

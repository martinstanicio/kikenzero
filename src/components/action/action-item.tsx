import { Badge } from "@/components/reui/badge";
import { Blobatar } from "@/components/ui/blobatar";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  formatActionCode,
  getActionStatusLabel,
  getActionStatusVariant,
  isActionOverdue,
} from "@/modules/action/presentation";
import type { ActionListItem } from "@/modules/action/types";

export type ActionItemData = Pick<
  ActionListItem,
  "description" | "dueDate" | "id" | "state" | "stateUpdater"
>;

export type ActionItemProps = React.ComponentProps<typeof Item> & {
  action: ActionItemData;
  showTooltips?: boolean;
};

export function ActionItem({ action, showTooltips = true, ...props }: ActionItemProps) {
  const overdue = isActionOverdue(action.state, action.dueDate);
  const blobatar = (
    <Blobatar name={action.stateUpdater.email} src={action.stateUpdater.image || undefined} />
  );

  return (
    <Item variant={overdue ? "destructive" : "outline"} {...props}>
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
        <ItemTitle>{formatActionCode(action.id)}</ItemTitle>
        <ItemDescription className="line-clamp-2">{action.description}</ItemDescription>
      </ItemContent>

      <ItemActions>
        <Badge variant={getActionStatusVariant(action.state)}>
          {getActionStatusLabel(action.state)}
        </Badge>
      </ItemActions>
    </Item>
  );
}

import { IconChecklist } from "@tabler/icons-react";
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
import type { ActionListItem } from "@/modules/action/types";

export type ActionItemData = Pick<ActionListItem, "code" | "description" | "id" | "stateUpdater">;

export type ActionItemProps = React.ComponentProps<typeof Item> & {
  action: ActionItemData;
  showActions?: boolean;
  showTooltips?: boolean;
};

export function ActionItem({
  action,
  showActions = true,
  showTooltips = true,
  ...props
}: ActionItemProps) {
  return (
    <Item variant="outline" {...props}>
      <ItemMedia>
        {showTooltips ? (
          <Tooltip>
            <TooltipTrigger>
              <Blobatar
                name={action.stateUpdater.email}
                src={action.stateUpdater.image || undefined}
              />
            </TooltipTrigger>
            <TooltipContent>Enviado por {action.stateUpdater.name}</TooltipContent>
          </Tooltip>
        ) : (
          <Blobatar name={action.stateUpdater.email} src={action.stateUpdater.image || undefined} />
        )}
      </ItemMedia>

      <ItemContent>
        <ItemTitle>{action.code}</ItemTitle>
        <ItemDescription className="line-clamp-2">{action.description}</ItemDescription>
      </ItemContent>

      {showActions && (
        <ItemActions>
          {showTooltips ? (
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    aria-label="Ver acción"
                    nativeButton={false}
                    render={<Link href={`/acciones/${action.id}`} />}
                    size="icon"
                    variant="outline"
                  >
                    <IconChecklist />
                  </Button>
                }
              />
              <TooltipContent>Ver acción</TooltipContent>
            </Tooltip>
          ) : (
            <Button
              aria-label="Ver acción"
              nativeButton={false}
              render={<Link href={`/acciones/${action.id}`} />}
              size="icon"
              variant="outline"
            >
              <IconChecklist />
            </Button>
          )}
        </ItemActions>
      )}
    </Item>
  );
}

import type { ReactElement } from "react";

import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ItemGroup } from "@/components/ui/item";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

type ParticipationCardProps<T extends { id: number }> = {
  title: string;
  icon: ReactElement;
  tooltip: string;
  items: T[];
  renderItem: (item: T) => ReactElement;
};

export function ParticipationCard<T extends { id: number }>({
  title,
  icon,
  tooltip,
  items,
  renderItem,
}: ParticipationCardProps<T>) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardAction>{icon}</CardAction>
      </CardHeader>
      <CardContent>
        <ItemGroup>
          {items.map((item) => (
            <Tooltip key={item.id}>
              <TooltipTrigger render={renderItem(item)} />
              <TooltipContent>{tooltip}</TooltipContent>
            </Tooltip>
          ))}
        </ItemGroup>
      </CardContent>
    </Card>
  );
}

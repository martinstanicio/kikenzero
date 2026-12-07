import { IconFall } from "@tabler/icons-react";

import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";
import type { Incident } from "@/modules/incident/types";

export type IncidentItemData = Pick<Incident, "code" | "description" | "id">;

export type IncidentItemProps = React.ComponentProps<typeof Item> & {
  incident: IncidentItemData;
};

export function IncidentItem({ incident, ...props }: IncidentItemProps) {
  return (
    <Item size="xs" variant="outline" {...props}>
      <ItemMedia variant="icon">
        <IconFall />
      </ItemMedia>
      <ItemContent>
        <ItemTitle className="block">{incident.code}</ItemTitle>
        <ItemDescription className="line-clamp-2">{incident.description}</ItemDescription>
      </ItemContent>
    </Item>
  );
}

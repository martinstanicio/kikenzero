import { IconArrowRight, IconFall } from "@tabler/icons-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import type { Incident } from "@/modules/incident/types";

export type IncidentItemData = Pick<Incident, "code" | "description" | "id">;

export type IncidentItemProps = React.ComponentProps<typeof Item> & {
  incident: IncidentItemData;
  showActions?: boolean;
};

export function IncidentItem({ incident, showActions = true, ...props }: IncidentItemProps) {
  return (
    <Item size="xs" variant="outline" {...props}>
      <ItemMedia variant="icon">
        <IconFall />
      </ItemMedia>
      <ItemContent>
        <ItemTitle className="block">{incident.code}</ItemTitle>
        <ItemDescription className="line-clamp-2">{incident.description}</ItemDescription>
      </ItemContent>
      {showActions && (
        <ItemActions>
          <Button
            aria-label="Ver detalle del incidente"
            nativeButton={false}
            render={<Link href={`/incidentes/${incident.code}`} />}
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

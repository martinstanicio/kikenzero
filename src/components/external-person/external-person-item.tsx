import { IconUser } from "@tabler/icons-react";

import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";
import type { ExternalPerson } from "@/modules/external-person/types";

export type ExternalPersonItemProps = React.ComponentProps<typeof Item> & {
  externalPerson: ExternalPerson;
};

export function ExternalPersonItem({ externalPerson, ...props }: ExternalPersonItemProps) {
  return (
    <Item size="xs" variant="outline" {...props}>
      <ItemMedia variant="icon">
        <IconUser />
      </ItemMedia>
      <ItemContent>
        <ItemTitle className="block">{externalPerson.name}</ItemTitle>
        <ItemDescription className="line-clamp-2">
          {externalPerson.notes || "Sin observaciones"}
        </ItemDescription>
      </ItemContent>
    </Item>
  );
}

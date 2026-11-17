import { IconArrowRight } from "@tabler/icons-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from "@/components/ui/item";
import type { QuickObservationWithDetails } from "@/modules/quick-observation/types";

export type QuickObservationItemProps = React.ComponentProps<typeof Item> & {
  observation: QuickObservationWithDetails;
};

export function QuickObservationItem({ observation, ...props }: QuickObservationItemProps) {
  return (
    <Item variant="outline" {...props}>
      <ItemContent>
        <ItemTitle>{observation.code}</ItemTitle>
        <ItemDescription className="line-clamp-2">{observation.description}</ItemDescription>
      </ItemContent>

      <ItemActions>
        <Button
          nativeButton={false}
          render={<Link href={`/observaciones-rapidas/${observation.code}`} />}
          variant="outline"
        >
          <span>Ver detalle</span>
          <IconArrowRight />
        </Button>
      </ItemActions>
    </Item>
  );
}

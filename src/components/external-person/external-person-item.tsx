"use client";

import { IconBrandWhatsapp, IconMail, IconPhone, IconUser } from "@tabler/icons-react";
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
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { ExternalPerson } from "@/modules/external-person/types";

export type ExternalPersonItemProps = Omit<React.ComponentProps<typeof Item>, "href"> & {
  externalPerson: ExternalPerson;
  showActions?: boolean;
};

export function ExternalPersonItem({
  externalPerson,
  showActions = true,
  ...props
}: ExternalPersonItemProps) {
  return (
    <Item size="sm" variant="outline" {...props}>
      <ItemMedia variant="icon">
        <IconUser />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>{externalPerson.name}</ItemTitle>
        <ItemDescription>{externalPerson.notes || "Sin observaciones"}</ItemDescription>

        {showActions && (externalPerson.phone || externalPerson.email) && (
          <div>
            {externalPerson.phone && (
              <>
                <Button
                  nativeButton={false}
                  render={
                    <Link href={`https://wa.me/${externalPerson.phone.replace(/[^0-9]/g, "")}`} />
                  }
                  size="xs"
                  variant="link"
                >
                  <IconBrandWhatsapp />
                  WhatsApp
                </Button>
                <Button
                  nativeButton={false}
                  render={<Link href={`tel:${externalPerson.phone}`} />}
                  size="xs"
                  variant="link"
                >
                  <IconPhone />
                  {externalPerson.phone}
                </Button>
              </>
            )}
            {externalPerson.email && (
              <Button
                nativeButton={false}
                render={<Link href={`mailto:${externalPerson.email}`} />}
                size="xs"
                variant="link"
              >
                <IconMail />
                {externalPerson.email}
              </Button>
            )}
          </div>
        )}
      </ItemContent>
      {showActions && (
        <ItemActions>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  nativeButton={false}
                  render={<Link href={`/personas-externas/${externalPerson.id}`} />}
                  size="icon"
                  variant="outline"
                >
                  <IconUser />
                </Button>
              }
            />
            <TooltipContent>Ver persona externa</TooltipContent>
          </Tooltip>
        </ItemActions>
      )}
    </Item>
  );
}

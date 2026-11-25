"use client";
import { IconBrandWhatsapp, IconMail, IconPhone, IconUser } from "@tabler/icons-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";
import type { ExternalPerson as ExternalPersonData } from "@/modules/external-person/types";

export type ExternalPersonProps = Omit<React.ComponentProps<typeof Item>, "href"> & {
  externalPerson: ExternalPersonData;
  showActions?: boolean;
};

export function ExternalPerson({
  externalPerson,
  showActions = true,
  ...props
}: ExternalPersonProps) {
  return (
    <Item size="sm" variant="outline" {...props}>
      <ItemMedia variant="icon">
        <IconUser />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>{externalPerson.name}</ItemTitle>
        {externalPerson.notes && <ItemDescription>{externalPerson.notes}</ItemDescription>}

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
    </Item>
  );
}

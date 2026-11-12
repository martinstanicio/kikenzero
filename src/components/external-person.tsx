"use client";
import { IconBrandWhatsapp, IconMail, IconPhone, IconUser } from "@tabler/icons-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";
import { ExternalPerson as ExternalPersonData } from "@/generated/prisma/client";

export type ExternalPersonProps = Omit<React.ComponentProps<typeof Item>, "href"> & {
  person: ExternalPersonData;
  showActions?: boolean;
};

export function ExternalPerson({ person, showActions = true, ...props }: ExternalPersonProps) {
  return (
    <Item size="sm" variant="outline" {...props}>
      <ItemMedia variant="icon">
        <IconUser />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>{person.name}</ItemTitle>
        {person.notes && <ItemDescription>{person.notes}</ItemDescription>}

        {showActions && (person.phone || person.email) && (
          <div>
            {person.phone && (
              <>
                <Button
                  nativeButton={false}
                  render={<Link href={`https://wa.me/${person.phone.replace(/[^0-9]/g, "")}`} />}
                  size="xs"
                  variant="link"
                >
                  <IconBrandWhatsapp />
                  WhatsApp
                </Button>
                <Button
                  nativeButton={false}
                  render={<Link href={`tel:${person.phone}`} />}
                  size="xs"
                  variant="link"
                >
                  <IconPhone />
                  {person.phone}
                </Button>
              </>
            )}
            {person.email && (
              <Button
                nativeButton={false}
                render={<Link href={`mailto:${person.email}`} />}
                size="xs"
                variant="link"
              >
                <IconMail />
                {person.email}
              </Button>
            )}
          </div>
        )}
      </ItemContent>
    </Item>
  );
}

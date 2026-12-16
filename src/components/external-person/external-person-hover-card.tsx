import { IconBrandWhatsapp, IconMail, IconPhone } from "@tabler/icons-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { Separator } from "@/components/ui/separator";
import type { ExternalPerson } from "@/modules/external-person/types";

type ExternalPersonHoverCardProps = React.ComponentProps<typeof HoverCard> & {
  children: React.ReactElement;
  externalPerson: ExternalPerson;
};

export function ExternalPersonHoverCard({
  children,
  externalPerson,
  ...props
}: ExternalPersonHoverCardProps) {
  return (
    <HoverCard {...props}>
      <HoverCardTrigger render={children} />
      <HoverCardContent className="w-full">
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-0.5">
            <span className="font-medium tracking-tight">
              {externalPerson.name}{" "}
              <span className="text-muted-foreground">(#{externalPerson.id})</span>
            </span>
            {externalPerson.notes && (
              <span className="text-xs text-muted-foreground">{externalPerson.notes}</span>
            )}
          </div>

          {(externalPerson.phone || externalPerson.email) && (
            <>
              <Separator />
              <div className="flex flex-col gap-2 text-xs">
                {externalPerson.phone && (
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      className="flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
                      href={`tel:${externalPerson.phone}`}
                    >
                      <IconPhone className="size-3.5 shrink-0" />
                      <span>{externalPerson.phone}</span>
                    </Link>
                    <Button
                      nativeButton={false}
                      render={
                        <Link
                          href={`https://wa.me/${externalPerson.phone.replace(/[^0-9]/g, "")}`}
                          rel="noopener noreferrer"
                          target="_blank"
                        />
                      }
                      size="xs"
                      variant="outline"
                    >
                      <IconBrandWhatsapp data-icon="inline-start" />
                      WhatsApp
                    </Button>
                  </div>
                )}

                {externalPerson.email && (
                  <Link
                    className="flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
                    href={`mailto:${externalPerson.email}`}
                  >
                    <IconMail className="size-3.5 shrink-0" />
                    <span className="truncate">{externalPerson.email}</span>
                  </Link>
                )}
              </div>
            </>
          )}
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}

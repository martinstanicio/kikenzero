import { IconBrandWhatsapp, IconMail, IconPhone } from "@tabler/icons-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import type { ExternalPerson } from "@/modules/external-person/types";

type ExternalPersonIntroductionProps = React.ComponentProps<typeof Card> & {
  person: ExternalPerson;
  active?: boolean;
};

export function ExternalPersonIntroduction({
  person,
  active = true,
  ...props
}: ExternalPersonIntroductionProps) {
  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle className="text-2xl tracking-tight">
          {person.name} <span className="text-muted-foreground">(#{person.id})</span>
        </CardTitle>
        <CardDescription>{person.notes || "Sin observaciones"}</CardDescription>

        <CardAction>
          <Badge variant={active ? "success" : "destructive"}>
            {active ? "Activa" : "Desactivada"}
          </Badge>
        </CardAction>
      </CardHeader>

      <CardContent>
        <ItemGroup>
          <Item size="sm">
            <ItemMedia variant="icon">
              <IconPhone />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Teléfono</ItemTitle>
              <ItemDescription>
                {person.phone ? (
                  <Link href={`tel:${person.phone}`}>{person.phone}</Link>
                ) : (
                  "Sin especificar"
                )}
              </ItemDescription>
            </ItemContent>
            {person.phone && (
              <ItemActions>
                <Button
                  nativeButton={false}
                  render={
                    <Link
                      href={`https://wa.me/${person.phone.replace(/[^0-9]/g, "")}`}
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
              </ItemActions>
            )}
          </Item>

          <Item size="sm">
            <ItemMedia variant="icon">
              <IconMail />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Correo electrónico</ItemTitle>
              <ItemDescription>
                {person.email ? (
                  <Link href={`mailto:${person.email}`}>{person.email}</Link>
                ) : (
                  "Sin especificar"
                )}
              </ItemDescription>
            </ItemContent>
          </Item>
        </ItemGroup>
      </CardContent>
    </Card>
  );
}

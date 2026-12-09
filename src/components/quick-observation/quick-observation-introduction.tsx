import { IconBuilding, IconCalendar, IconMapPin } from "@tabler/icons-react";

import { Badge } from "@/components/reui/badge";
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
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { formatDateTime } from "@/lib/datetime";
import type { QuickObservationWithDetails } from "@/modules/quick-observation/types";
import { formatQuickObservationCode } from "@/modules/quick-observation/util";

type QuickObservationIntroductionProps = React.ComponentProps<typeof Card> & {
  observation: QuickObservationWithDetails;
};

export function QuickObservationIntroduction({
  observation,
  ...props
}: QuickObservationIntroductionProps) {
  const items = [
    {
      title: "Fecha del reporte",
      icon: IconCalendar,
      content: formatDateTime(observation.createdAt),
    },
    {
      title: "Departamento",
      icon: IconBuilding,
      content: observation.department.name,
    },
    {
      title: "Área",
      icon: IconMapPin,
      content: observation.area,
    },
  ];

  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle className="tracking-tight">
          {formatQuickObservationCode(observation.id)}
        </CardTitle>

        <CardAction className="flex flex-wrap gap-1">
          {observation.status === "aprobado" && <Badge variant="success">Aprobada</Badge>}
          {observation.status === "rechazado" && <Badge variant="destructive">Rechazada</Badge>}
          {observation.status === "pendiente" && <Badge variant="warning">Pendiente</Badge>}
        </CardAction>
      </CardHeader>

      <CardContent>
        <CardDescription>{observation.description}</CardDescription>

        <ItemGroup>
          {items.map((item) => (
            <Item key={item.title} size="sm">
              <ItemMedia variant="icon">
                <item.icon />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>{item.title}</ItemTitle>
                <ItemDescription>{item.content}</ItemDescription>
              </ItemContent>
            </Item>
          ))}
        </ItemGroup>

        {observation.potentialHarms && observation.potentialHarms.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {observation.potentialHarms.map((harm) => (
              <Badge key={harm.id} variant="outline">
                {harm.description}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

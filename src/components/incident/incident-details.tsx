import {
  IconClock,
  IconContract,
  IconDeviceWorkstation,
  IconFall,
  IconPencil,
  IconProgress,
  IconTimelineEvent,
  IconTool,
  IconUser,
  IconUsersGroup,
} from "@tabler/icons-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { IncidentWithDetails } from "@/modules/incident/types";

type IncidentDetailsProps = React.ComponentProps<typeof Card> & {
  incident: IncidentWithDetails;
};

export function IncidentDetails({ incident, ...props }: IncidentDetailsProps) {
  const items = [
    {
      title: "Máquina / Equipo",
      icon: IconTool,
      content: incident.machineEquipment,
    },
    {
      title: "Estación de trabajo",
      icon: IconDeviceWorkstation,
      content: incident.workstationName,
    },
  ];

  if (incident.shopAxis) {
    items.push({
      title: "Shop Axis",
      icon: IconProgress,
      content: incident.shopAxis.name,
    });
  }

  if (incident.operationProcedure) {
    items.push({
      title: "Procedimiento de operación",
      icon: IconPencil,
      content: incident.operationProcedure.name,
    });
  }

  if (incident.workClassification) {
    items.push({
      title: "Clasificación de trabajo",
      icon: IconTimelineEvent,
      content: incident.workClassification.name,
    });
  }

  if (incident.degreeOfInjury) {
    items.push({
      title: "Grado de lesión",
      icon: IconFall,
      content: incident.degreeOfInjury.name,
    });
  }

  if (incident.yokotenRank) {
    items.push({
      title: "Rango Yokoten",
      icon: IconUsersGroup,
      content: incident.yokotenRank.name,
    });
  }

  if (incident.employmentType) {
    items.push({
      title: "Tipo de empleo",
      icon: IconContract,
      content: incident.employmentType.name,
    });
  }

  if (incident.workFrequency) {
    items.push({
      title: "Frecuencia de trabajo",
      icon: IconClock,
      content: incident.workFrequency.name,
    });
  }

  if (incident.jobType) {
    items.push({
      title: "Tipo de trabajo",
      icon: IconUser,
      content: incident.jobType.name,
    });
  }

  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle className="text-lg">Detalles técnicos y operativos</CardTitle>
      </CardHeader>

      <CardContent>
        <ItemGroup className="flex-row flex-wrap">
          {items.map((item) => (
            <Item className="flex-1 basis-80" key={item.title} size="sm">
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
      </CardContent>
    </Card>
  );
}

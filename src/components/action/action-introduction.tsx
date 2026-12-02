import { IconCalendar, IconClock, IconFile, IconNotes, IconPencil } from "@tabler/icons-react";

import { EmployeeItem } from "@/components/employee/employee-item";
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@/components/ui/attachment";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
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
import { getActionStatusLabel, getActionStatusVariant } from "@/modules/action/presentation";
import type { ActionWithDetails } from "@/modules/action/types";

type ActionIntroductionProps = React.ComponentProps<typeof Card> & {
  action: ActionWithDetails;
};

export function ActionIntroduction({ action, ...props }: ActionIntroductionProps) {
  const version = action.versions[0];
  const latestState = action.states[0];
  const initialState = action.states.at(-1);

  if (!version || !latestState) return null;

  const items = [
    {
      title: "Fecha de creación",
      icon: IconCalendar,
      content: formatDateTime(initialState?.updatedAt ?? latestState.updatedAt),
    },
    {
      title: "Último cambio de estado",
      icon: IconClock,
      content: formatDateTime(latestState.updatedAt),
    },
  ];

  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle className="tracking-tight">{action.code}</CardTitle>

        <CardAction className="flex flex-wrap gap-1">
          <Badge variant={getActionStatusVariant(latestState.state)}>
            {getActionStatusLabel(latestState.state)}
          </Badge>
        </CardAction>
      </CardHeader>

      <CardContent>
        <CardDescription className="whitespace-pre-wrap">{version.description}</CardDescription>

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

          {latestState.notes && (
            <Item size="sm" variant="outline">
              <ItemMedia variant="icon">
                <IconNotes />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>Observaciones del estado actual</ItemTitle>
                <ItemDescription>{latestState.notes}</ItemDescription>
              </ItemContent>
            </Item>
          )}
        </ItemGroup>

        {version.attachments.length > 0 && (
          <div className="flex flex-col gap-3">
            <span className="text-xs font-medium text-muted-foreground">Archivos adjuntos</span>

            <div className="flex flex-wrap gap-2">
              {version.attachments.map((file) => (
                <Attachment key={file.id}>
                  <AttachmentMedia variant="icon">
                    <IconFile />
                  </AttachmentMedia>
                  <AttachmentContent>
                    <AttachmentTitle>{file.name}</AttachmentTitle>
                    {file.mimeType && (
                      <AttachmentDescription>{file.mimeType}</AttachmentDescription>
                    )}
                  </AttachmentContent>
                </Attachment>
              ))}
            </div>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex-col items-stretch gap-4 border-t">
        <div className="flex flex-col gap-2">
          <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
            <IconPencil className="size-4" />
            Actualizado el {formatDateTime(version.updatedAt)} por:
          </span>
          <EmployeeItem employee={version.updater} />
        </div>
      </CardFooter>
    </Card>
  );
}

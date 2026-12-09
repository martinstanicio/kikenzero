import { IconCalendar, IconClock, IconFile, IconNotes, IconPencil } from "@tabler/icons-react";
import Link from "next/link";

import { EmployeeItem } from "@/components/employee/employee-item";
import { Badge } from "@/components/reui/badge";
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@/components/ui/attachment";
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
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatDate, formatDateTime } from "@/lib/datetime";
import {
  formatActionCode,
  getActionStatusLabel,
  getActionStatusVariant,
  isActionOverdue,
} from "@/modules/action/presentation";
import type { ActionWithDetails } from "@/modules/action/types";

type ActionIntroductionProps = React.ComponentProps<typeof Card> & {
  action: ActionWithDetails;
};

export function ActionIntroduction({ action, ...props }: ActionIntroductionProps) {
  const overdue = isActionOverdue(action.state, action.dueDate);
  const items = [
    {
      title: "Fecha de vencimiento",
      icon: IconCalendar,
      content: formatDate(action.dueDate),
    },
    {
      title: "Fecha de creación",
      icon: IconCalendar,
      content: formatDateTime(action.createdAt),
    },
    {
      title: "Último cambio de estado",
      icon: IconClock,
      content: formatDateTime(action.stateUpdatedAt),
    },
  ];

  return (
    <Card variant={overdue ? "destructive" : "default"} {...props}>
      <CardHeader>
        <CardTitle className="tracking-tight">{formatActionCode(action.id)}</CardTitle>

        <CardAction className="flex flex-wrap gap-1">
          <Badge variant={getActionStatusVariant(action.state)}>
            {getActionStatusLabel(action.state)}
          </Badge>
        </CardAction>
      </CardHeader>

      <CardContent>
        <CardDescription className="whitespace-pre-wrap">{action.description}</CardDescription>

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

          {action.stateNotes && (
            <Item size="sm" variant="outline">
              <ItemMedia variant="icon">
                <IconNotes />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>Observaciones del estado actual</ItemTitle>
                <ItemDescription>{action.stateNotes}</ItemDescription>
              </ItemContent>
            </Item>
          )}
        </ItemGroup>

        {action.attachments.length > 0 && (
          <div className="flex flex-col gap-3">
            <span className="text-xs font-medium text-muted-foreground">Archivos adjuntos</span>

            <div className="flex flex-wrap gap-2">
              {action.attachments.map((file) => (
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
            Actualizado el {formatDateTime(action.updatedAt)} por:
          </span>
          <Tooltip>
            <TooltipTrigger
              render={
                <EmployeeItem
                  employee={action.updater}
                  render={
                    action.updater.username ? (
                      <Link href={`/empleados/${action.updater.username}`} />
                    ) : undefined
                  }
                />
              }
            />
            <TooltipContent>Ver empleado</TooltipContent>
          </Tooltip>
        </div>
      </CardFooter>
    </Card>
  );
}

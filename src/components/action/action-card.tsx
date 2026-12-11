import { IconArrowRight, IconCalendar } from "@tabler/icons-react";
import Link from "next/link";

import { Badge } from "@/components/reui/badge";
import { AvatarGroup } from "@/components/ui/avatar";
import { Blobatar } from "@/components/ui/blobatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatDate } from "@/lib/datetime";
import {
  formatActionCode,
  getActionStatusLabel,
  getActionStatusVariant,
  isActionOverdue,
} from "@/modules/action/presentation";
import type { ActionListItem } from "@/modules/action/types";

export type ActionCardProps = React.ComponentProps<typeof Card> & {
  action: ActionListItem;
};

export function ActionCard({ action, ...props }: ActionCardProps) {
  const overdue = isActionOverdue(action.state, action.dueDate);

  return (
    <Card variant={overdue ? "destructive" : "default"} {...props}>
      <CardHeader>
        <CardTitle className="truncate">{formatActionCode(action.id)}</CardTitle>
        <CardAction>
          <Badge variant={getActionStatusVariant(action.state)}>
            {getActionStatusLabel(action.state)}
          </Badge>
        </CardAction>
      </CardHeader>

      <CardContent className="flex-1">
        <CardDescription className="line-clamp-3">{action.description}</CardDescription>

        <div
          className={
            overdue
              ? "flex items-center gap-1.5 text-xs font-medium text-destructive"
              : "flex items-center gap-1.5 text-xs text-muted-foreground"
          }
        >
          <IconCalendar className="size-3.5 shrink-0" />
          <span>
            {overdue ? "Venció el" : "Vence el"} {formatDate(action.dueDate)}
          </span>
        </div>

        <AvatarGroup>
          {action.responsibles.map((person) => (
            <Tooltip key={person.id}>
              <TooltipTrigger
                render={
                  person.username ? <Link href={`/empleados/${person.username}`} /> : undefined
                }
              >
                <Blobatar blobatar={{ title: person.name }} name={person.name} />
              </TooltipTrigger>
              <TooltipContent>{person.name}</TooltipContent>
            </Tooltip>
          ))}
        </AvatarGroup>
      </CardContent>

      <CardFooter className="border-t">
        <Button
          className="w-full"
          nativeButton={false}
          render={<Link href={`/acciones/${action.id}`} />}
          variant="secondary"
        >
          <span>Ver detalle</span>
          <IconArrowRight data-icon="inline-end" />
        </Button>
      </CardFooter>
    </Card>
  );
}

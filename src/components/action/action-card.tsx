import { IconArrowRight } from "@tabler/icons-react";
import Link from "next/link";

import { AvatarGroup } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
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
import { getActionStatusLabel, getActionStatusVariant } from "@/modules/action/presentation";
import type { ActionListItem } from "@/modules/action/types";

export type ActionCardProps = React.ComponentProps<typeof Card> & {
  action: ActionListItem;
};

export function ActionCard({ action, ...props }: ActionCardProps) {
  const version = action.versions[0];
  const state = action.states[0]?.state;

  if (!version) return null;

  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle className="truncate">{action.code}</CardTitle>
        <CardAction>
          <Badge variant={getActionStatusVariant(state)}>{getActionStatusLabel(state)}</Badge>
        </CardAction>
      </CardHeader>

      <CardContent className="flex-1">
        <CardDescription className="line-clamp-3">{version.description}</CardDescription>

        <AvatarGroup>
          {version.responsibles.map((person) => (
            <Tooltip key={person.id}>
              <TooltipTrigger>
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

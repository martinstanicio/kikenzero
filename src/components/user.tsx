"use client";

import { IconUser } from "@tabler/icons-react";
import Link from "next/link";

import { getRoleLabel } from "@/auth/permissions";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { User as UserData } from "@/lib/types";
import { getInitials } from "@/lib/util";

export type UserProps = Omit<React.ComponentProps<typeof Item>, "href"> & {
  showAction?: boolean;
  user: UserData;
};

export function User({ showAction = true, user, ...props }: UserProps) {
  const initials = getInitials(user.name);

  return (
    <Item size="xs" variant="outline" {...props}>
      <ItemMedia>
        <Avatar>
          {user.image && <AvatarImage src={user.image} />}
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
      </ItemMedia>
      <ItemContent>
        <ItemTitle className="block">
          {user.name} <span className="text-muted-foreground">(#{user.username})</span>
        </ItemTitle>
        <ItemDescription>{getRoleLabel(user.role) || user.role || user.position}</ItemDescription>
      </ItemContent>
      {showAction && (
        <ItemActions>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  nativeButton={false}
                  render={<Link href={user.username ? `/empleados/${user.username}` : "#"} />}
                  size="icon"
                  variant="outline"
                >
                  <IconUser />
                </Button>
              }
            />
            <TooltipContent>Ver empleado</TooltipContent>
          </Tooltip>
        </ItemActions>
      )}
    </Item>
  );
}

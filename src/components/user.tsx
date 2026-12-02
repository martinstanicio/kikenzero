"use client";

import { IconUser } from "@tabler/icons-react";
import Link from "next/link";

import { getRoleLabel } from "@/auth/permissions";
import { Blobatar } from "@/components/ui/blobatar";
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

export type UserProps = Omit<React.ComponentProps<typeof Item>, "href"> & {
  showActions?: boolean;
  user: UserData;
};

export function User({ showActions = true, user, ...props }: UserProps) {
  return (
    <Item size="xs" variant="outline" {...props}>
      <ItemMedia>
        <Blobatar name={user.email} src={user.image || undefined} />
      </ItemMedia>
      <ItemContent>
        <ItemTitle className="block">
          {user.name} <span className="text-muted-foreground">(#{user.username})</span>
        </ItemTitle>
        <ItemDescription>{getRoleLabel(user.role) || user.role || user.position}</ItemDescription>
      </ItemContent>
      {showActions && (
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

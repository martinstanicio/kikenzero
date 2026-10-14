"use client";

import { IconLogout } from "@tabler/icons-react";
import { cn } from "cn";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getInitials } from "@/lib/util";

export type ProfileProps = React.ComponentProps<"div"> & {
  name: string;
  avatar?: string;
};

export function Profile({ name, avatar, className, ...props }: ProfileProps) {
  return (
    <div
      className={cn("flex items-center gap-2 sm:gap-3", className)}
      {...props}
    >
      <div className="flex items-center gap-2.5 pl-1 sm:pl-2">
        <Avatar size="default">
          {avatar && <AvatarImage alt={name} src={avatar} />}
          <AvatarFallback>{getInitials(name)}</AvatarFallback>
        </Avatar>
        <span className="hidden font-medium text-foreground text-sm leading-none sm:inline-block">
          {name}
        </span>
      </div>

      <Tooltip>
        <TooltipTrigger
          aria-label="Cerrar sesión"
          className="inline-flex"
          render={
            <Button
              className={cn(
                "text-muted-foreground hover:bg-destructive/10 hover:text-destructive",
                className,
              )}
              size="icon-sm"
              variant="ghost"
            />
          }
        >
          <IconLogout />
        </TooltipTrigger>
        <TooltipContent>Cerrar sesión</TooltipContent>
      </Tooltip>
    </div>
  );
}

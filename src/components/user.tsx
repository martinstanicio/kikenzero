"use client";

import Link from "next/link";

import { getRoleLabel } from "@/auth/permissions";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { User as UserData } from "@/lib/types";
import { getInitials } from "@/lib/util";

export type UserProps = Omit<React.ComponentProps<typeof Button>, "href"> & {
  user: UserData;
};

export function User({ user, ...props }: UserProps) {
  const initials = getInitials(user.name);

  return (
    <Button
      nativeButton={false}
      render={<Link href={user.username ? `/empleados/${user.username}` : "#"} />}
      size="lg"
      variant="ghost"
      {...props}
    >
      <Avatar size="sm">
        {user.image && <AvatarImage alt={user.name} src={user.image} />}
        <AvatarFallback>{initials}</AvatarFallback>
      </Avatar>
      <span className="truncate leading-tight">
        {user.name}{" "}
        <span className="text-muted-foreground">
          ({getRoleLabel(user.role) || user.role || user.position})
        </span>
      </span>
    </Button>
  );
}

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
import { EmployeeWithDetails } from "@/modules/employee/types";

export type EmployeeItemProps = Omit<React.ComponentProps<typeof Item>, "href"> & {
  avatarSize?: React.ComponentProps<typeof Blobatar>["size"];
  employee: EmployeeWithDetails;
  showAction?: boolean;
};

export function EmployeeItem({
  avatarSize = "default",
  showAction = true,
  employee,
  ...props
}: EmployeeItemProps) {
  return (
    <Item size="xs" variant="outline" {...props}>
      <ItemMedia>
        <Blobatar size={avatarSize} name={employee.email} src={employee.image || undefined} />
      </ItemMedia>
      <ItemContent>
        <ItemTitle className="block">
          {employee.name} <span className="text-muted-foreground">(#{employee.username})</span>
        </ItemTitle>
        <ItemDescription>
          {getRoleLabel(employee.role) || employee.role || employee.position}
        </ItemDescription>
      </ItemContent>
      {showAction && (
        <ItemActions>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  nativeButton={false}
                  render={
                    <Link href={employee.username ? `/empleados/${employee.username}` : "#"} />
                  }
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

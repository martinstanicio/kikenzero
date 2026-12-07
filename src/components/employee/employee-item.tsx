"use client";

import { getRoleLabel } from "@/auth/permissions";
import { Blobatar } from "@/components/ui/blobatar";
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";
import { EmployeeWithDetails } from "@/modules/employee/types";

export type EmployeeItemProps = React.ComponentProps<typeof Item> & {
  avatarSize?: React.ComponentProps<typeof Blobatar>["size"];
  employee: EmployeeWithDetails;
};

export function EmployeeItem({ avatarSize = "default", employee, ...props }: EmployeeItemProps) {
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
    </Item>
  );
}

import { IconMail } from "@tabler/icons-react";
import Link from "next/link";

import { UserRole, roleLabels } from "@/auth/permissions";
import { Blobatar } from "@/components/ui/blobatar";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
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
import { EmployeeWithDetails } from "@/modules/employee/types";

type EmployeeIntroductionProps = React.ComponentProps<typeof Card> & {
  employee: EmployeeWithDetails;
};

export function EmployeeIntroduction({ employee, ...props }: EmployeeIntroductionProps) {
  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle className="text-2xl tracking-tight">
          {employee.name} <span className="text-muted-foreground">(#{employee.username})</span>
        </CardTitle>
        <CardDescription>{roleLabels[employee.role as UserRole]}</CardDescription>

        <CardAction>
          <Blobatar name={employee.email} size="lg" src={employee.image || undefined} />
        </CardAction>
      </CardHeader>

      <CardContent>
        <ItemGroup>
          <Item size="sm">
            <ItemMedia variant="icon">
              <IconMail />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Email</ItemTitle>
              <ItemDescription>
                <Link href={`mailto:${employee.email}`}>{employee.email}</Link>
              </ItemDescription>
            </ItemContent>
          </Item>
        </ItemGroup>
      </CardContent>
    </Card>
  );
}

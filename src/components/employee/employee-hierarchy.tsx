import { IconUserUp, IconUsers } from "@tabler/icons-react";
import Link from "next/link";

import { EmployeeItem } from "@/components/employee/employee-item";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ItemGroup } from "@/components/ui/item";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { EmployeeWithHierarchy } from "@/modules/employee/types";

type EmployeeHierarchyProps = React.ComponentProps<typeof Card> & {
  employee: EmployeeWithHierarchy;
};

export function EmployeeHierarchy({ employee, ...props }: EmployeeHierarchyProps) {
  const hasSupervisor = employee.supervisorId !== employee.id;
  const team = employee.subordinates.filter((subordinate) => subordinate.id !== employee.id);

  if (!hasSupervisor && team.length === 0) return null;

  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle>Organización</CardTitle>
      </CardHeader>

      <CardContent>
        <div className="flex flex-col gap-4">
          {hasSupervisor && (
            <div className="flex flex-col gap-2">
              <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <IconUserUp className="size-4" />
                Supervisor
              </span>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <EmployeeItem
                      employee={employee.supervisor}
                      render={
                        employee.supervisor.username ? (
                          <Link href={`/empleados/${employee.supervisor.username}`} />
                        ) : undefined
                      }
                    />
                  }
                />
                <TooltipContent>Ver empleado</TooltipContent>
              </Tooltip>
            </div>
          )}

          {team.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <IconUsers className="size-4" />
                Equipo a cargo ({team.length})
              </span>
              <ItemGroup>
                {team.map((member) => (
                  <Tooltip key={member.id}>
                    <TooltipTrigger
                      render={
                        <EmployeeItem
                          employee={member}
                          render={
                            member.username ? (
                              <Link href={`/empleados/${member.username}`} />
                            ) : undefined
                          }
                        />
                      }
                    />
                    <TooltipContent>Ver empleado</TooltipContent>
                  </Tooltip>
                ))}
              </ItemGroup>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

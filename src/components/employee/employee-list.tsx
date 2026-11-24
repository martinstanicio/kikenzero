import { IconInboxOff } from "@tabler/icons-react";

import { EmployeeItem } from "@/components/employee/employee-item";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import type { EmployeeWithDetails } from "@/modules/employee/types";

type EmployeeListProps = {
  employees: EmployeeWithDetails[];
};

export function EmployeeList({ employees }: EmployeeListProps) {
  return (
    <div className="flex flex-col gap-6">
      {employees.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <IconInboxOff />
            </EmptyMedia>
            <EmptyTitle>No hay empleados registrados</EmptyTitle>
            <EmptyDescription>
              Actualmente no existen empleados registrados en el sistema.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
          {employees.map((employee) => (
            <EmployeeItem avatarSize="lg" employee={employee} key={employee.id} size="default" />
          ))}
        </div>
      )}
    </div>
  );
}

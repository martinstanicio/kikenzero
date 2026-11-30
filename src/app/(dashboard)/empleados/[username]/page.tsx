import { IconArrowLeft } from "@tabler/icons-react";
import { cn } from "cn";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden } from "next/navigation";

import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { EmployeeHierarchy } from "@/components/employee/employee-hierarchy";
import { EmployeeIntroduction } from "@/components/employee/employee-introduction";
import { Button } from "@/components/ui/button";
import { hasPermissions } from "@/lib/permissions";
import { getEmployee } from "@/modules/employee/actions/read";

export async function generateMetadata({
  params,
}: PageProps<"/empleados/[username]">): Promise<Metadata> {
  if (!(await hasPermissions({ employee: ["read"] }))) forbidden();

  const { username } = await params;

  const response = await getEmployee(Number(username));

  if (!response.success) throw new Error(response.data.message);

  const employee = response.data;

  return {
    title: `${employee.name} #(${employee.username})`,
    description: `Detalle del empleado ${employee.name} (#${employee.username})`,
  };
}

export default async function EmployeePage({ params }: PageProps<"/empleados/[username]">) {
  if (!(await hasPermissions({ employee: ["read"] }))) forbidden();

  const { username } = await params;
  const response = await getEmployee(Number(username));

  if (!response.success) throw new Error(response.data.message);

  const employee = response.data;
  const hasSupervisor = employee.supervisorId !== employee.id;
  const hasTeam = employee.subordinates.length > 0;
  const showHierarchy = hasSupervisor || hasTeam;

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <BreadcrumbTitle title={employee.name} />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Button
          className="w-full sm:w-auto"
          nativeButton={false}
          render={<Link href="/empleados" />}
          size="sm"
          variant="outline"
        >
          <IconArrowLeft />
          <span>Volver a empleados</span>
        </Button>
      </div>

      <div className={cn(showHierarchy && "grid grid-cols-1 items-start gap-6 lg:grid-cols-2")}>
        <EmployeeIntroduction employee={employee} />
        {showHierarchy && <EmployeeHierarchy employee={employee} />}
      </div>
    </div>
  );
}

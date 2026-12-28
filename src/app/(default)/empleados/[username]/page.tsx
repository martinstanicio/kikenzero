import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden, notFound } from "next/navigation";

import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { EmployeeHierarchy } from "@/components/employee/employee-hierarchy";
import { EmployeeIntroduction } from "@/components/employee/employee-introduction";
import { EmployeeParticipation } from "@/components/employee/employee-participation";
import { Button } from "@/components/ui/button";
import { hasPermissions } from "@/lib/permissions";
import { getEmployee, getEmployeeParticipation } from "@/modules/employee/actions/read";

export async function generateMetadata({
  params,
}: PageProps<"/empleados/[username]">): Promise<Metadata> {
  if (!(await hasPermissions({ employee: ["read"] }))) forbidden();

  const { username } = await params;
  const employeeUsername = Number(username);

  if (!Number.isSafeInteger(employeeUsername) || employeeUsername <= 0) notFound();

  const response = await getEmployee(employeeUsername);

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
  const employeeUsername = Number(username);

  if (!Number.isSafeInteger(employeeUsername) || employeeUsername <= 0) notFound();

  const response = await getEmployee(employeeUsername);

  if (!response.success) throw new Error(response.data.message);

  const employee = response.data;
  const participationResponse = await getEmployeeParticipation(employee.id);

  if (!participationResponse.success) throw new Error(participationResponse.data.message);

  const hasSupervisor = employee.supervisorId !== employee.id;
  const hasTeam = employee.subordinates.length > 0;
  const showHierarchy = hasSupervisor || hasTeam;

  return (
    <>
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

      <EmployeeParticipation
        hierarchy={showHierarchy ? <EmployeeHierarchy employee={employee} /> : undefined}
        introduction={<EmployeeIntroduction employee={employee} />}
        participation={participationResponse.data}
      />
    </>
  );
}

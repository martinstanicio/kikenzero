import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden } from "next/navigation";

import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { EmployeeIntroduction } from "@/components/employee/employee-introduction";
import { Button } from "@/components/ui/button";
import { hasPermissions } from "@/lib/has-permissions";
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

      <EmployeeIntroduction className="flex-1" employee={employee} />
    </div>
  );
}

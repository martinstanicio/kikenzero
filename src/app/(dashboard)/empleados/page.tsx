import type { Metadata } from "next";
import { forbidden } from "next/navigation";

import { EmployeeList } from "@/components/employee/employee-list";
import { hasPermissions } from "@/lib/has-permissions";
import { getEmployees } from "@/modules/employee/actions/read";

export const metadata: Metadata = {
  title: "Empleados",
  description: "Listado de empleados registrados en la planta.",
};

export default async function EmployeesPage() {
  if (!(await hasPermissions({ employee: ["read"] }))) forbidden();

  const employeesRes = await getEmployees();
  const employees = employeesRes.success ? employeesRes.data : [];

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Empleados</h1>
        <p className="text-sm text-muted-foreground">
          Listado de empleados registrados en la planta.
        </p>
      </div>

      <EmployeeList employees={employees} />
    </div>
  );
}

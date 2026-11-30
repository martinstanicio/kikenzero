"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { EmployeeWithDetails, EmployeeWithHierarchy } from "@/modules/employee/types";

export const getEmployees = cache(async (): Promise<ActionResponse<EmployeeWithDetails[]>> => {
  if (!(await hasPermissions({ employee: ["read"] }))) forbidden();

  try {
    const employees = await prisma.employee.findMany({
      orderBy: { name: "asc" },
      include: {
        roles: true,
      },
    });

    return { success: true, data: employees };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener los empleados",
        errors: [error],
      },
    };
  }
});

export const getEmployee = cache(
  async (username: number): Promise<ActionResponse<EmployeeWithHierarchy>> => {
    if (!(await hasPermissions({ employee: ["read"] }))) forbidden();

    let employee;

    try {
      employee = await prisma.employee.findUnique({
        where: { username },
        include: {
          roles: true,
          supervisor: {
            include: {
              roles: true,
            },
          },
          subordinates: {
            where: {
              active: true,
            },
            include: {
              roles: true,
            },
            orderBy: { name: "asc" },
          },
        },
      });
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener el empleado",
          errors: [error],
        },
      };
    }

    if (!employee) notFound();

    const employeeWithTeam: EmployeeWithHierarchy = {
      ...employee,
      subordinates: employee.subordinates.filter((subordinate) => subordinate.id !== employee.id),
    };

    return { success: true, data: employeeWithTeam };
  },
);

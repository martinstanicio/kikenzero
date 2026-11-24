"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { Department, DepartmentWithCount } from "@/modules/department/types";

export const getDepartments = cache(async (): Promise<ActionResponse<Department[]>> => {
  if (!(await hasPermissions({ department: ["read"] }))) forbidden();

  try {
    const departments = await prisma.department.findMany({
      orderBy: { name: "asc" },
    });

    return { success: true, data: departments };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener los departamentos",
        errors: [error],
      },
    };
  }
});

export const getDepartmentsWithCount = cache(
  async (): Promise<ActionResponse<DepartmentWithCount[]>> => {
    if (!(await hasPermissions({ department: ["read"] }))) forbidden();

    try {
      const departments = await prisma.department.findMany({
        orderBy: { name: "asc" },
        include: {
          _count: {
            select: { incidents: true, quickObservations: true },
          },
        },
      });

      return { success: true, data: departments };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener los departamentos",
          errors: [error],
        },
      };
    }
  },
);

export const getDepartment = cache(async (id: number): Promise<ActionResponse<Department>> => {
  if (!(await hasPermissions({ department: ["read"] }))) forbidden();

  let department;

  try {
    department = await prisma.department.findUnique({
      where: { id },
    });
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener el departamento",
        errors: [error],
      },
    };
  }

  if (!department) notFound();

  return { success: true, data: department };
});

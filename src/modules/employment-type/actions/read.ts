"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { EmploymentType, EmploymentTypeWithCount } from "@/modules/employment-type/types";

export const getEmploymentTypes = cache(async (): Promise<ActionResponse<EmploymentType[]>> => {
  if (!(await hasPermissions({ "employment-type": ["read"] }))) forbidden();

  try {
    const employmentTypes = await prisma.employmentType.findMany({
      orderBy: { name: "asc" },
    });

    return { success: true, data: employmentTypes };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener los tipos de empleo",
        errors: [error],
      },
    };
  }
});

export const getEmploymentTypesWithCount = cache(
  async (): Promise<ActionResponse<EmploymentTypeWithCount[]>> => {
    if (!(await hasPermissions({ "employment-type": ["read"] }))) forbidden();

    try {
      const employmentTypes = await prisma.employmentType.findMany({
        orderBy: { name: "asc" },
        include: {
          _count: {
            select: { incidents: true },
          },
        },
      });

      return { success: true, data: employmentTypes };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener los tipos de empleo",
          errors: [error],
        },
      };
    }
  },
);

export const getEmploymentType = cache(
  async (id: number): Promise<ActionResponse<EmploymentType>> => {
    if (!(await hasPermissions({ "employment-type": ["read"] }))) forbidden();

    let employmentType;

    try {
      employmentType = await prisma.employmentType.findUnique({
        where: { id },
      });
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener el tipo de empleo",
          errors: [error],
        },
      };
    }

    if (!employmentType) notFound();

    return { success: true, data: employmentType };
  },
);

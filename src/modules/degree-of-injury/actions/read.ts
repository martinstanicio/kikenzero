"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { DegreeOfInjury, DegreeOfInjuryWithCount } from "@/modules/degree-of-injury/types";

export const getDegreeOfInjuries = cache(async (): Promise<ActionResponse<DegreeOfInjury[]>> => {
  if (!(await hasPermissions({ "degree-of-injury": ["read"] }))) forbidden();

  try {
    const degreeOfInjuries = await prisma.degreeOfInjury.findMany({
      orderBy: { name: "asc" },
    });

    return { success: true, data: degreeOfInjuries };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener los grados de lesión",
        errors: [error],
      },
    };
  }
});

export const getDegreeOfInjuriesWithCount = cache(
  async (): Promise<ActionResponse<DegreeOfInjuryWithCount[]>> => {
    if (!(await hasPermissions({ "degree-of-injury": ["read"] }))) forbidden();

    try {
      const degreeOfInjuries = await prisma.degreeOfInjury.findMany({
        orderBy: { name: "asc" },
        include: {
          _count: {
            select: { incidents: true },
          },
        },
      });

      return { success: true, data: degreeOfInjuries };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener los grados de lesión",
          errors: [error],
        },
      };
    }
  },
);

export const getDegreeOfInjury = cache(
  async (id: number): Promise<ActionResponse<DegreeOfInjury>> => {
    if (!(await hasPermissions({ "degree-of-injury": ["read"] }))) forbidden();

    let degreeOfInjury;

    try {
      degreeOfInjury = await prisma.degreeOfInjury.findUnique({
        where: { id },
      });
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener el grado de lesión",
          errors: [error],
        },
      };
    }

    if (!degreeOfInjury) notFound();

    return { success: true, data: degreeOfInjury };
  },
);

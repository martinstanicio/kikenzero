"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type {
  CorporateSafetyProgram,
  CorporateSafetyProgramWithCount,
} from "@/modules/corporate-safety-program/types";

export const getCorporateSafetyPrograms = cache(
  async (): Promise<ActionResponse<CorporateSafetyProgram[]>> => {
    if (!(await hasPermissions({ "corporate-safety-program": ["read"] }))) forbidden();

    try {
      const programs = await prisma.corporateSafetyProgram.findMany({
        orderBy: { code: "asc" },
      });

      return { success: true, data: programs };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener los programas corporativos de seguridad",
          errors: [error],
        },
      };
    }
  },
);

export const getCorporateSafetyProgramsWithCount = cache(
  async (): Promise<ActionResponse<CorporateSafetyProgramWithCount[]>> => {
    if (!(await hasPermissions({ "corporate-safety-program": ["read"] }))) forbidden();

    try {
      const programs = await prisma.corporateSafetyProgram.findMany({
        orderBy: { code: "asc" },
        include: {
          _count: {
            select: { hazards: true },
          },
        },
      });

      return { success: true, data: programs };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener los programas corporativos de seguridad",
          errors: [error],
        },
      };
    }
  },
);

export const getCorporateSafetyProgram = cache(
  async (id: number): Promise<ActionResponse<CorporateSafetyProgram>> => {
    if (!(await hasPermissions({ "corporate-safety-program": ["read"] }))) forbidden();

    let program;

    try {
      program = await prisma.corporateSafetyProgram.findUnique({
        where: { id },
      });
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener el programa corporativo de seguridad",
          errors: [error],
        },
      };
    }

    if (!program) notFound();

    return { success: true, data: program };
  },
);

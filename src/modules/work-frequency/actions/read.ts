"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { WorkFrequency, WorkFrequencyWithCount } from "@/modules/work-frequency/types";

export const getWorkFrequencies = cache(async (): Promise<ActionResponse<WorkFrequency[]>> => {
  if (!(await hasPermissions({ "work-frequency": ["read"] }))) forbidden();

  try {
    const workFrequencies = await prisma.workFrequency.findMany({
      orderBy: { name: "asc" },
    });

    return { success: true, data: workFrequencies };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener las frecuencias de trabajo",
        errors: [error],
      },
    };
  }
});

export const getWorkFrequenciesWithCount = cache(
  async (): Promise<ActionResponse<WorkFrequencyWithCount[]>> => {
    if (!(await hasPermissions({ "work-frequency": ["read"] }))) forbidden();

    try {
      const workFrequencies = await prisma.workFrequency.findMany({
        orderBy: { name: "asc" },
        include: {
          _count: {
            select: { incidents: true },
          },
        },
      });

      return { success: true, data: workFrequencies };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener las frecuencias de trabajo",
          errors: [error],
        },
      };
    }
  },
);

export const getWorkFrequency = cache(
  async (id: number): Promise<ActionResponse<WorkFrequency>> => {
    if (!(await hasPermissions({ "work-frequency": ["read"] }))) forbidden();

    let workFrequency;

    try {
      workFrequency = await prisma.workFrequency.findUnique({
        where: { id },
      });
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener la frecuencia de trabajo",
          errors: [error],
        },
      };
    }

    if (!workFrequency) notFound();

    return { success: true, data: workFrequency };
  },
);

"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { PotentialHarm } from "@/modules/potential-harm/types";

export const getPotentialHarms = cache(async (): Promise<ActionResponse<PotentialHarm[]>> => {
  if (!(await hasPermissions({ "potential-harm": ["read"] }))) forbidden();

  try {
    const potentialHarms = await prisma.potentialHarm.findMany({
      orderBy: { description: "asc" },
    });

    return { success: true, data: potentialHarms };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener los daños potenciales",
        errors: [error],
      },
    };
  }
});

export const getPotentialHarm = cache(
  async (id: number): Promise<ActionResponse<PotentialHarm>> => {
    if (!(await hasPermissions({ "potential-harm": ["read"] }))) forbidden();

    let potentialHarm;

    try {
      potentialHarm = await prisma.potentialHarm.findUnique({
        where: { id },
      });
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener el daño potencial",
          errors: [error],
        },
      };
    }

    if (!potentialHarm) notFound();

    return { success: true, data: potentialHarm };
  },
);

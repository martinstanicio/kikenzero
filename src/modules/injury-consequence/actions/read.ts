"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type {
  InjuryConsequence,
  InjuryConsequenceWithCount,
} from "@/modules/injury-consequence/types";

export const getInjuryConsequences = cache(
  async (): Promise<ActionResponse<InjuryConsequence[]>> => {
    if (!(await hasPermissions({ "injury-consequence": ["read"] }))) forbidden();

    try {
      const injuryConsequences = await prisma.injuryConsequence.findMany({
        orderBy: { description: "asc" },
      });

      return { success: true, data: injuryConsequences };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener las consecuencias de lesión",
          errors: [error],
        },
      };
    }
  },
);

export const getInjuryConsequencesWithCount = cache(
  async (): Promise<ActionResponse<InjuryConsequenceWithCount[]>> => {
    if (!(await hasPermissions({ "injury-consequence": ["read"] }))) forbidden();

    try {
      const injuryConsequences = await prisma.injuryConsequence.findMany({
        orderBy: { description: "asc" },
        include: {
          _count: {
            select: { risks: true },
          },
        },
      });

      return { success: true, data: injuryConsequences };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener las consecuencias de lesión",
          errors: [error],
        },
      };
    }
  },
);

export const getInjuryConsequence = cache(
  async (id: number): Promise<ActionResponse<InjuryConsequence>> => {
    if (!(await hasPermissions({ "injury-consequence": ["read"] }))) forbidden();

    let injuryConsequence;

    try {
      injuryConsequence = await prisma.injuryConsequence.findUnique({
        where: { id },
      });
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener la consecuencia de lesión",
          errors: [error],
        },
      };
    }

    if (!injuryConsequence) notFound();

    return { success: true, data: injuryConsequence };
  },
);

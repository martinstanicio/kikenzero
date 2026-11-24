"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type {
  WorkClassification,
  WorkClassificationWithCount,
} from "@/modules/work-classification/types";

export const getWorkClassifications = cache(
  async (): Promise<ActionResponse<WorkClassification[]>> => {
    if (!(await hasPermissions({ "work-classification": ["read"] }))) forbidden();

    try {
      const workClassifications = await prisma.workClassification.findMany({
        orderBy: { name: "asc" },
      });

      return { success: true, data: workClassifications };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener las clasificaciones de trabajo",
          errors: [error],
        },
      };
    }
  },
);

export const getWorkClassificationsWithCount = cache(
  async (): Promise<ActionResponse<WorkClassificationWithCount[]>> => {
    if (!(await hasPermissions({ "work-classification": ["read"] }))) forbidden();

    try {
      const workClassifications = await prisma.workClassification.findMany({
        orderBy: { name: "asc" },
        include: {
          _count: {
            select: { incidents: true },
          },
        },
      });

      return { success: true, data: workClassifications };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener las clasificaciones de trabajo",
          errors: [error],
        },
      };
    }
  },
);

export const getWorkClassification = cache(
  async (id: number): Promise<ActionResponse<WorkClassification>> => {
    if (!(await hasPermissions({ "work-classification": ["read"] }))) forbidden();

    let workClassification;

    try {
      workClassification = await prisma.workClassification.findUnique({
        where: { id },
      });
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener la clasificación de trabajo",
          errors: [error],
        },
      };
    }

    if (!workClassification) notFound();

    return { success: true, data: workClassification };
  },
);

"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { Classification, ClassificationWithCount } from "@/modules/classification/types";

export const getClassifications = cache(async (): Promise<ActionResponse<Classification[]>> => {
  if (!(await hasPermissions({ classification: ["read"] }))) forbidden();

  try {
    const classifications = await prisma.classification.findMany({
      orderBy: { name: "asc" },
    });

    return { success: true, data: classifications };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener las clasificaciones",
        errors: [error],
      },
    };
  }
});

export const getClassificationsWithCount = cache(
  async (): Promise<ActionResponse<ClassificationWithCount[]>> => {
    if (!(await hasPermissions({ classification: ["read"] }))) forbidden();

    try {
      const classifications = await prisma.classification.findMany({
        orderBy: { name: "asc" },
        include: {
          _count: {
            select: { incidents: true },
          },
        },
      });

      return { success: true, data: classifications };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener las clasificaciones",
          errors: [error],
        },
      };
    }
  },
);

export const getClassification = cache(
  async (id: number): Promise<ActionResponse<Classification>> => {
    if (!(await hasPermissions({ classification: ["read"] }))) forbidden();

    let classification;

    try {
      classification = await prisma.classification.findUnique({
        where: { id },
      });
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener la clasificación",
          errors: [error],
        },
      };
    }

    if (!classification) notFound();

    return { success: true, data: classification };
  },
);

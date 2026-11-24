"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { YokotenRank, YokotenRankWithCount } from "@/modules/yokoten-rank/types";

export const getYokotenRanks = cache(async (): Promise<ActionResponse<YokotenRank[]>> => {
  if (!(await hasPermissions({ "yokoten-rank": ["read"] }))) forbidden();

  try {
    const yokotenRanks = await prisma.yokotenRank.findMany({
      orderBy: { name: "asc" },
    });

    return { success: true, data: yokotenRanks };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener los rangos de yokoten",
        errors: [error],
      },
    };
  }
});

export const getYokotenRanksWithCount = cache(
  async (): Promise<ActionResponse<YokotenRankWithCount[]>> => {
    if (!(await hasPermissions({ "yokoten-rank": ["read"] }))) forbidden();

    try {
      const yokotenRanks = await prisma.yokotenRank.findMany({
        orderBy: { name: "asc" },
        include: {
          _count: {
            select: { incidents: true },
          },
        },
      });

      return { success: true, data: yokotenRanks };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener los rangos de yokoten",
          errors: [error],
        },
      };
    }
  },
);

export const getYokotenRank = cache(async (id: number): Promise<ActionResponse<YokotenRank>> => {
  if (!(await hasPermissions({ "yokoten-rank": ["read"] }))) forbidden();

  let yokotenRank;

  try {
    yokotenRank = await prisma.yokotenRank.findUnique({
      where: { id },
    });
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener el rango de yokoten",
        errors: [error],
      },
    };
  }

  if (!yokotenRank) notFound();

  return { success: true, data: yokotenRank };
});

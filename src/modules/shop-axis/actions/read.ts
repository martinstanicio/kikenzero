"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { ShopAxis, ShopAxisWithCount } from "@/modules/shop-axis/types";

export const getShopAxes = cache(async (): Promise<ActionResponse<ShopAxis[]>> => {
  if (!(await hasPermissions({ "shop-axis": ["read"] }))) forbidden();

  try {
    const shopAxes = await prisma.shopAxis.findMany({
      orderBy: { name: "asc" },
    });

    return { success: true, data: shopAxes };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener los ejes de planta",
        errors: [error],
      },
    };
  }
});

export const getShopAxesWithCount = cache(
  async (): Promise<ActionResponse<ShopAxisWithCount[]>> => {
    if (!(await hasPermissions({ "shop-axis": ["read"] }))) forbidden();

    try {
      const shopAxes = await prisma.shopAxis.findMany({
        orderBy: { name: "asc" },
        include: {
          _count: {
            select: { incidents: true },
          },
        },
      });

      return { success: true, data: shopAxes };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener los ejes de planta",
          errors: [error],
        },
      };
    }
  },
);

export const getShopAxis = cache(async (id: number): Promise<ActionResponse<ShopAxis>> => {
  if (!(await hasPermissions({ "shop-axis": ["read"] }))) forbidden();

  let shopAxis;

  try {
    shopAxis = await prisma.shopAxis.findUnique({
      where: { id },
    });
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener el eje de planta",
        errors: [error],
      },
    };
  }

  if (!shopAxis) notFound();

  return { success: true, data: shopAxis };
});

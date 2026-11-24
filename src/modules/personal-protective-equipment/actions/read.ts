"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type {
  PersonalProtectiveEquipment,
  PersonalProtectiveEquipmentWithCount,
} from "@/modules/personal-protective-equipment/types";

export const getPersonalProtectiveEquipments = cache(
  async (): Promise<ActionResponse<PersonalProtectiveEquipment[]>> => {
    if (!(await hasPermissions({ "personal-protective-equipment": ["read"] }))) forbidden();

    try {
      const items = await prisma.personalProtectiveEquipment.findMany({
        orderBy: { name: "asc" },
      });

      return { success: true, data: items };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener los elementos de protección personal",
          errors: [error],
        },
      };
    }
  },
);

export const getPersonalProtectiveEquipmentsWithCount = cache(
  async (): Promise<ActionResponse<PersonalProtectiveEquipmentWithCount[]>> => {
    if (!(await hasPermissions({ "personal-protective-equipment": ["read"] }))) forbidden();

    try {
      const items = await prisma.personalProtectiveEquipment.findMany({
        orderBy: { name: "asc" },
        include: {
          _count: {
            select: { risks: true },
          },
        },
      });

      return { success: true, data: items };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener los elementos de protección personal",
          errors: [error],
        },
      };
    }
  },
);

export const getPersonalProtectiveEquipment = cache(
  async (id: number): Promise<ActionResponse<PersonalProtectiveEquipment>> => {
    if (!(await hasPermissions({ "personal-protective-equipment": ["read"] }))) forbidden();

    let item;

    try {
      item = await prisma.personalProtectiveEquipment.findUnique({
        where: { id },
      });
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener el elemento de protección personal",
          errors: [error],
        },
      };
    }

    if (!item) notFound();

    return { success: true, data: item };
  },
);

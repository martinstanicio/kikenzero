"use server";

import { cache } from "react";

import type { PersonalProtectiveEquipment } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";

export const getPersonalProtectiveEquipments = cache(
  async (): Promise<ActionResponse<PersonalProtectiveEquipment[]>> => {
    try {
      const items = await prisma.personalProtectiveEquipment.findMany();

      return { success: true, data: items };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener los elementos de protección personal.",
          errors: [error],
        },
      };
    }
  },
);

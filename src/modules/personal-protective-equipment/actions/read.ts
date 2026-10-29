"use server";

import { cacheTag } from "next/cache";

import type { PersonalProtectiveEquipment } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";

export async function getPersonalProtectiveEquipments(): Promise<
  ActionResponse<PersonalProtectiveEquipment[]>
> {
  "use cache";
  cacheTag("personal-protective-equipment");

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
}

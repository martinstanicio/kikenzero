"use server";

import { cacheTag, revalidatePath, updateTag } from "next/cache";
import { z } from "zod";

import type { PersonalProtectiveEquipment } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";

import { personalProtectiveEquipmentForm, personalProtectiveEquipmentFormSchema } from "./types";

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

export async function createPersonalProtectiveEquipment(
  data: personalProtectiveEquipmentForm,
): Promise<ActionResponse<PersonalProtectiveEquipment>> {
  try {
    const validated = personalProtectiveEquipmentFormSchema.parse(data);
    const item = await prisma.personalProtectiveEquipment.create({
      data: {
        name: validated.name,
      },
    });
    updateTag("personal-protective-equipment");
    revalidatePath("/elementos-proteccion-personal");

    return { success: true, data: item };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        data: {
          message: error.issues[0]?.message || "Error de validación.",
          errors: error.issues,
        },
      };
    }

    return {
      success: false,
      data: {
        message: "Error al crear el elemento de protección personal.",
        errors: [error],
      },
    };
  }
}

export async function updatePersonalProtectiveEquipment(
  id: number,
  data: personalProtectiveEquipmentForm,
): Promise<ActionResponse<PersonalProtectiveEquipment>> {
  try {
    const validated = personalProtectiveEquipmentFormSchema.parse(data);
    const item = await prisma.personalProtectiveEquipment.update({
      where: { id },
      data: {
        name: validated.name,
      },
    });
    updateTag("personal-protective-equipment");
    revalidatePath("/elementos-proteccion-personal");

    return { success: true, data: item };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        data: {
          message: error.issues[0]?.message || "Error de validación.",
          errors: error.issues,
        },
      };
    }

    return {
      success: false,
      data: {
        message: "Error al actualizar el elemento de protección personal.",
        errors: [error],
      },
    };
  }
}

export async function deletePersonalProtectiveEquipment(id: number): Promise<ActionResponse<null>> {
  try {
    await prisma.personalProtectiveEquipment.delete({
      where: { id },
    });
    updateTag("personal-protective-equipment");
    revalidatePath("/elementos-proteccion-personal");

    return { success: true, data: null };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al eliminar el elemento de protección personal.",
        errors: [error],
      },
    };
  }
}

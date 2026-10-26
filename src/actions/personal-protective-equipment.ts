"use server";

import { cacheTag, revalidatePath, updateTag } from "next/cache";
import { z } from "zod";

import type { PersonalProtectiveEquipment } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";

const ppeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es obligatorio")
    .max(255, "El nombre no puede superar los 255 caracteres"),
});

export type PPEFormData = z.infer<typeof ppeSchema>;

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
  data: PPEFormData,
): Promise<ActionResponse<PersonalProtectiveEquipment>> {
  try {
    const validated = ppeSchema.parse(data);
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
  data: PPEFormData,
): Promise<ActionResponse<PersonalProtectiveEquipment>> {
  try {
    const validated = ppeSchema.parse(data);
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

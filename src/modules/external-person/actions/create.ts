"use server";

import { revalidatePath } from "next/cache";
import { forbidden } from "next/navigation";
import { z } from "zod";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import {
  type ExternalPerson,
  type ExternalPersonForm,
  externalPersonFormSchema,
} from "@/modules/external-person/types";
import { toExternalPerson } from "@/modules/external-person/util";

export const createExternalPerson = async (
  data: ExternalPersonForm,
): Promise<ActionResponse<ExternalPerson>> => {
  if (!(await hasPermissions({ "external-person": ["create"] }))) forbidden();

  try {
    const user = await getCurrentUser();
    const validated = externalPersonFormSchema.parse(data);

    const externalPerson = await prisma.$transaction(async (tx) => {
      const entity = await tx.externalPerson.create({ data: {} });
      const version = await tx.externalPersonVersion.create({
        data: {
          externalPersonId: entity.id,
          name: validated.name,
          phone: validated.phone || null,
          email: validated.email || null,
          notes: validated.notes || null,
          active: true,
          updatedAt: new Date(),
          updatedBy: Number(user.id),
        },
      });

      return toExternalPerson(entity.id, version);
    });

    revalidatePath("/config/personas-externas");
    revalidatePath("/incidentes/nuevo");

    return { success: true, data: externalPerson };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        data: {
          message: error.issues[0]?.message || "Error de validación",
          errors: error.issues,
        },
      };
    }

    return {
      success: false,
      data: {
        message: "Error al crear la persona externa",
        errors: [error],
      },
    };
  }
};

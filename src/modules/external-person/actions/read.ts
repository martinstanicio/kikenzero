"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { ExternalPerson, ExternalPersonWithCount } from "@/modules/external-person/types";

export const getExternalPeople = cache(async (): Promise<ActionResponse<ExternalPerson[]>> => {
  if (!(await hasPermissions({ "external-person": ["read"] }))) forbidden();

  try {
    const externalPeople = await prisma.externalPerson.findMany({
      orderBy: { name: "asc" },
    });

    return { success: true, data: externalPeople };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener las personas externas",
        errors: [error],
      },
    };
  }
});

export const getExternalPeopleWithCount = cache(
  async (): Promise<ActionResponse<ExternalPersonWithCount[]>> => {
    if (!(await hasPermissions({ "external-person": ["read"] }))) forbidden();

    try {
      const externalPeople = await prisma.externalPerson.findMany({
        orderBy: { name: "asc" },
        include: {
          _count: {
            select: { involvedIncidents: true, witnessIncidents: true },
          },
        },
      });

      return { success: true, data: externalPeople };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener las personas externas",
          errors: [error],
        },
      };
    }
  },
);

export const getExternalPerson = cache(
  async (id: number): Promise<ActionResponse<ExternalPerson>> => {
    if (!(await hasPermissions({ "external-person": ["read"] }))) forbidden();

    let externalPerson;

    try {
      externalPerson = await prisma.externalPerson.findUnique({
        where: { id },
      });
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener la persona externa",
          errors: [error],
        },
      };
    }

    if (!externalPerson) notFound();

    return { success: true, data: externalPerson };
  },
);

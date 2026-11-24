"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type {
  OperationProcedure,
  OperationProcedureWithCount,
} from "@/modules/operation-procedure/types";

export const getOperationProcedures = cache(
  async (): Promise<ActionResponse<OperationProcedure[]>> => {
    if (!(await hasPermissions({ "operation-procedure": ["read"] }))) forbidden();

    try {
      const operationProcedures = await prisma.operationProcedure.findMany({
        orderBy: { name: "asc" },
      });

      return { success: true, data: operationProcedures };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener los procedimientos de operación",
          errors: [error],
        },
      };
    }
  },
);

export const getOperationProceduresWithCount = cache(
  async (): Promise<ActionResponse<OperationProcedureWithCount[]>> => {
    if (!(await hasPermissions({ "operation-procedure": ["read"] }))) forbidden();

    try {
      const operationProcedures = await prisma.operationProcedure.findMany({
        orderBy: { name: "asc" },
        include: {
          _count: {
            select: { incidents: true },
          },
        },
      });

      return { success: true, data: operationProcedures };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener los procedimientos de operación",
          errors: [error],
        },
      };
    }
  },
);

export const getOperationProcedure = cache(
  async (id: number): Promise<ActionResponse<OperationProcedure>> => {
    if (!(await hasPermissions({ "operation-procedure": ["read"] }))) forbidden();

    let operationProcedure;

    try {
      operationProcedure = await prisma.operationProcedure.findUnique({
        where: { id },
      });
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener el procedimiento de operación",
          errors: [error],
        },
      };
    }

    if (!operationProcedure) notFound();

    return { success: true, data: operationProcedure };
  },
);

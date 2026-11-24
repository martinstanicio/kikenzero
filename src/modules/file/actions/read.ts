"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { File } from "@/modules/file/types";

export const getFiles = cache(async (): Promise<ActionResponse<File[]>> => {
  if (!(await hasPermissions({ file: ["read"] }))) forbidden();

  try {
    const files = await prisma.file.findMany({
      where: { deletedAt: null },
      orderBy: { name: "asc" },
    });

    return { success: true, data: files };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener los archivos",
        errors: [error],
      },
    };
  }
});

export const getFile = cache(async (id: number): Promise<ActionResponse<File>> => {
  if (!(await hasPermissions({ file: ["read"] }))) forbidden();

  let file;

  try {
    file = await prisma.file.findFirst({
      where: { id, deletedAt: null },
    });
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener el archivo",
        errors: [error],
      },
    };
  }

  if (!file) notFound();

  return { success: true, data: file };
});

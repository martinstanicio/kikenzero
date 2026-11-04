"use server";

import { cache } from "react";

import type { Process } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";

export const getProcesses = cache(async (): Promise<ActionResponse<Process[]>> => {
  try {
    const allProcesses = await prisma.process.findMany({
      orderBy: [{ revisionDate: "desc" }, { id: "desc" }],
    });

    const latestProcessesMap = new Map<string, Process>();
    for (const process of allProcesses) {
      if (!latestProcessesMap.has(process.code)) latestProcessesMap.set(process.code, process);
    }

    const uniqueProcesses = Array.from(latestProcessesMap.values()).sort((a, b) =>
      a.code.localeCompare(b.code, undefined, {
        numeric: true,
        sensitivity: "base",
      }),
    );

    return { success: true, data: uniqueProcesses };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener los procesos.",
        errors: [error],
      },
    };
  }
});

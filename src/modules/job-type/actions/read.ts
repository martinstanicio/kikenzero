"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import type { JobType, JobTypeWithCount } from "@/modules/job-type/types";

export const getJobTypes = cache(async (): Promise<ActionResponse<JobType[]>> => {
  if (!(await hasPermissions({ "job-type": ["read"] }))) forbidden();

  try {
    const jobTypes = await prisma.jobType.findMany({
      orderBy: { name: "asc" },
    });

    return { success: true, data: jobTypes };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener los tipos de trabajo",
        errors: [error],
      },
    };
  }
});

export const getJobTypesWithCount = cache(async (): Promise<ActionResponse<JobTypeWithCount[]>> => {
  if (!(await hasPermissions({ "job-type": ["read"] }))) forbidden();

  try {
    const jobTypes = await prisma.jobType.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: { incidents: true },
        },
      },
    });

    return { success: true, data: jobTypes };
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener los tipos de trabajo",
        errors: [error],
      },
    };
  }
});

export const getJobType = cache(async (id: number): Promise<ActionResponse<JobType>> => {
  if (!(await hasPermissions({ "job-type": ["read"] }))) forbidden();

  let jobType;

  try {
    jobType = await prisma.jobType.findUnique({
      where: { id },
    });
  } catch (error) {
    return {
      success: false,
      data: {
        message: "Error al obtener el tipo de trabajo",
        errors: [error],
      },
    };
  }

  if (!jobType) notFound();

  return { success: true, data: jobType };
});

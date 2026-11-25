"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import { getDepartments } from "@/modules/department/actions/read";
import { toDepartment } from "@/modules/department/util";
import { getPotentialHarms } from "@/modules/potential-harm/actions/read";
import { toPotentialHarm } from "@/modules/potential-harm/util";
import type {
  QuickObservationFormData,
  QuickObservationWithDetails,
} from "@/modules/quick-observation/types";

export const getQuickObservations = cache(
  async (): Promise<ActionResponse<QuickObservationWithDetails[]>> => {
    if (!(await hasPermissions({ "quick-observation": ["read"] }))) forbidden();

    try {
      const canReview = await hasPermissions({ "quick-observation": ["review"] });

      const observations = await prisma.quickObservation.findMany({
        where: {
          deletedAt: null,
          ...(canReview ? {} : { status: "aprobado" }),
        },
        include: {
          creator: { include: { roles: true } },
          department: {
            include: {
              versions: {
                orderBy: LATEST_VERSION_ORDER_BY,
                take: 1,
              },
            },
          },
          potentialHarms: {
            include: {
              versions: {
                orderBy: LATEST_VERSION_ORDER_BY,
                take: 1,
              },
            },
          },
          reviewer: { include: { roles: true } },
          deleter: { include: { roles: true } },
        },
        orderBy: [
          {
            reviewedAt: "asc",
          },
          {
            createdAt: "desc",
          },
        ],
      });

      const mappedObservations: QuickObservationWithDetails[] = observations.map((observation) => {
        const latestDepartmentVersion = observation.department.versions[0];

        return {
          ...observation,
          department: latestDepartmentVersion
            ? toDepartment(observation.department.id, latestDepartmentVersion)
            : { id: observation.department.id, code: "", name: "" },
          potentialHarms: observation.potentialHarms.flatMap((harm) => {
            const latestVersion = harm.versions[0];
            if (!latestVersion) return [];

            return [toPotentialHarm(harm.id, latestVersion)];
          }),
        };
      });

      return { success: true, data: mappedObservations };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener las observaciones rápidas",
          errors: [error],
        },
      };
    }
  },
);

export const getQuickObservation = cache(
  async (code: string): Promise<ActionResponse<QuickObservationWithDetails>> => {
    if (!(await hasPermissions({ "quick-observation": ["read"] }))) forbidden();

    const canReview = await hasPermissions({ "quick-observation": ["review"] });

    let observation;

    try {
      observation = await prisma.quickObservation.findFirst({
        where: {
          code,
          deletedAt: null,
          ...(canReview ? {} : { status: "aprobado" }),
        },
        include: {
          creator: { include: { roles: true } },
          department: {
            include: {
              versions: {
                orderBy: LATEST_VERSION_ORDER_BY,
                take: 1,
              },
            },
          },
          potentialHarms: {
            include: {
              versions: {
                orderBy: LATEST_VERSION_ORDER_BY,
                take: 1,
              },
            },
          },
          reviewer: { include: { roles: true } },
          deleter: { include: { roles: true } },
        },
      });
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener la observación rápida",
          errors: [error],
        },
      };
    }

    if (!observation) notFound();

    const latestDepartmentVersion = observation.department.versions[0];

    const mappedObservation: QuickObservationWithDetails = {
      ...observation,
      department: latestDepartmentVersion
        ? toDepartment(observation.department.id, latestDepartmentVersion)
        : { id: observation.department.id, code: "", name: "" },
      potentialHarms: observation.potentialHarms.flatMap((harm) => {
        const latestVersion = harm.versions[0];
        if (!latestVersion) return [];

        return [toPotentialHarm(harm.id, latestVersion)];
      }),
    };

    return { success: true, data: mappedObservation };
  },
);

export const getQuickObservationFormData = cache(
  async (): Promise<ActionResponse<QuickObservationFormData>> => {
    if (
      !(await hasPermissions({
        department: ["read"],
        "potential-harm": ["read"],
        "quick-observation": ["create"],
      }))
    ) {
      forbidden();
    }

    const [departmentsResponse, potentialHarmsResponse] = await Promise.all([
      getDepartments(),
      getPotentialHarms(),
    ]);

    if (!departmentsResponse.success) return departmentsResponse;
    if (!potentialHarmsResponse.success) return potentialHarmsResponse;

    return {
      success: true,
      data: {
        departments: departmentsResponse.data,
        potentialHarms: potentialHarmsResponse.data,
      },
    };
  },
);

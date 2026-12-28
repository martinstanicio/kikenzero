"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { getCurrentUser } from "@/auth";
import { hasPermissions } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_INCLUDE } from "@/lib/util";
import { getDepartments } from "@/modules/department/actions/read";
import { toDepartment } from "@/modules/department/util";
import { getProfileScope } from "@/modules/employee/util";
import { getPotentialHarms } from "@/modules/potential-harm/actions/read";
import { toPotentialHarm } from "@/modules/potential-harm/util";
import type {
  QuickObservationFormData,
  QuickObservationWithDetails,
} from "@/modules/quick-observation/types";

const quickObservationDetailInclude = {
  creator: { include: { roles: true } },
  department: { include: LATEST_VERSION_INCLUDE },
  potentialHarms: { include: LATEST_VERSION_INCLUDE },
  reviewer: { include: { roles: true } },
  deleter: { include: { roles: true } },
  attachments: true,
} as const;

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
        include: quickObservationDetailInclude,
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

export const getProfileQuickObservations = cache(
  async (creatorIds?: number[]): Promise<ActionResponse<QuickObservationWithDetails[]>> => {
    if (!(await hasPermissions({ "quick-observation": ["read"] }))) forbidden();

    if (creatorIds && creatorIds.length === 0) {
      return { success: true, data: [] };
    }

    try {
      const observations = await prisma.quickObservation.findMany({
        where: {
          deletedAt: null,
          ...(creatorIds ? { createdBy: { in: creatorIds } } : {}),
        },
        include: quickObservationDetailInclude,
        orderBy: [{ createdAt: "desc" }],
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
  async (id: number): Promise<ActionResponse<QuickObservationWithDetails>> => {
    if (!(await hasPermissions({ "quick-observation": ["read"] }))) forbidden();

    const [user, canReview] = await Promise.all([
      getCurrentUser(),
      hasPermissions({ "quick-observation": ["review"] }),
    ]);
    const userId = Number(user.id);
    const scope = canReview ? { mode: "all" as const } : await getProfileScope(userId, user.role);

    let observation;

    try {
      observation = await prisma.quickObservation.findFirst({
        where: {
          id,
          deletedAt: null,
          ...(canReview || scope.mode === "all"
            ? {}
            : {
                OR: [{ status: "aprobado" }, { createdBy: { in: [...scope.memberIds] } }],
              }),
        },
        include: {
          creator: { include: { roles: true } },
          department: { include: LATEST_VERSION_INCLUDE },
          potentialHarms: { include: LATEST_VERSION_INCLUDE },
          reviewer: { include: { roles: true } },
          deleter: { include: { roles: true } },
          attachments: true,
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
        : { id: observation.department.id, name: "" },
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
    const [hasFormPermissions, canCreateDepartment] = await Promise.all([
      hasPermissions({
        department: ["read"],
        "potential-harm": ["read"],
        "quick-observation": ["create"],
      }),
      hasPermissions({ department: ["create"] }),
    ]);

    if (!hasFormPermissions) {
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
        canCreateDepartment,
        departments: departmentsResponse.data,
        potentialHarms: potentialHarmsResponse.data,
      },
    };
  },
);

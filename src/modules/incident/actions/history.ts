"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import { toClassification } from "@/modules/classification/util";
import { toDegreeOfInjury } from "@/modules/degree-of-injury/util";
import { toDepartment } from "@/modules/department/util";
import { toEmploymentType } from "@/modules/employment-type/util";
import { toExternalPerson } from "@/modules/external-person/util";
import type { IncidentVersion } from "@/modules/incident/types";
import { toJobType } from "@/modules/job-type/util";
import { toOperationProcedure } from "@/modules/operation-procedure/util";
import { toSeverity } from "@/modules/severity/util";
import { toShopAxis } from "@/modules/shop-axis/util";
import { toWorkClassification } from "@/modules/work-classification/util";
import { toWorkFrequency } from "@/modules/work-frequency/util";
import { toYokotenRank } from "@/modules/yokoten-rank/util";

export const getIncidentVersions = cache(
  async (id: number): Promise<ActionResponse<IncidentVersion[]>> => {
    if (!(await hasPermissions({ incident: ["history"] }))) forbidden();

    let incident;

    try {
      incident = await prisma.incident.findUnique({
        where: { id },
        include: {
          versions: {
            orderBy: LATEST_VERSION_ORDER_BY,
            include: {
              updater: true,
              manager: true,
              department: {
                include: {
                  versions: {
                    orderBy: LATEST_VERSION_ORDER_BY,
                    take: 1,
                  },
                },
              },
              severity: {
                include: {
                  versions: {
                    orderBy: LATEST_VERSION_ORDER_BY,
                    take: 1,
                  },
                },
              },
              shopAxis: {
                include: {
                  versions: {
                    orderBy: LATEST_VERSION_ORDER_BY,
                    take: 1,
                  },
                },
              },
              operationProcedure: {
                include: {
                  versions: {
                    orderBy: LATEST_VERSION_ORDER_BY,
                    take: 1,
                  },
                },
              },
              workClassification: {
                include: {
                  versions: {
                    orderBy: LATEST_VERSION_ORDER_BY,
                    take: 1,
                  },
                },
              },
              degreeOfInjury: {
                include: {
                  versions: {
                    orderBy: LATEST_VERSION_ORDER_BY,
                    take: 1,
                  },
                },
              },
              yokotenRank: {
                include: {
                  versions: {
                    orderBy: LATEST_VERSION_ORDER_BY,
                    take: 1,
                  },
                },
              },
              employmentType: {
                include: {
                  versions: {
                    orderBy: LATEST_VERSION_ORDER_BY,
                    take: 1,
                  },
                },
              },
              workFrequency: {
                include: {
                  versions: {
                    orderBy: LATEST_VERSION_ORDER_BY,
                    take: 1,
                  },
                },
              },
              jobType: {
                include: {
                  versions: {
                    orderBy: LATEST_VERSION_ORDER_BY,
                    take: 1,
                  },
                },
              },
              involvedEmployees: true,
              witnessEmployees: true,
              involvedExternalPeople: {
                include: {
                  versions: {
                    orderBy: LATEST_VERSION_ORDER_BY,
                    take: 1,
                  },
                },
              },
              witnessExternalPeople: {
                include: {
                  versions: {
                    orderBy: LATEST_VERSION_ORDER_BY,
                    take: 1,
                  },
                },
              },
              classifications: {
                include: {
                  versions: {
                    orderBy: LATEST_VERSION_ORDER_BY,
                    take: 1,
                  },
                },
              },
              attachments: true,
            },
          },
        },
      });
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener el historial del incidente",
          errors: [error],
        },
      };
    }

    if (!incident) notFound();

    const mappedVersions: IncidentVersion[] = incident.versions.map((version) => ({
      ...version,
      department: version.department.versions[0]
        ? toDepartment(version.department.id, version.department.versions[0])
        : { id: version.department.id, code: "", name: "" },
      severity: version.severity?.versions[0]
        ? toSeverity(version.severity.id, version.severity.versions[0])
        : null,
      shopAxis: version.shopAxis?.versions[0]
        ? toShopAxis(version.shopAxis.id, version.shopAxis.versions[0])
        : null,
      operationProcedure: version.operationProcedure?.versions[0]
        ? toOperationProcedure(
            version.operationProcedure.id,
            version.operationProcedure.versions[0],
          )
        : null,
      workClassification: version.workClassification?.versions[0]
        ? toWorkClassification(
            version.workClassification.id,
            version.workClassification.versions[0],
          )
        : null,
      degreeOfInjury: version.degreeOfInjury?.versions[0]
        ? toDegreeOfInjury(version.degreeOfInjury.id, version.degreeOfInjury.versions[0])
        : null,
      yokotenRank: version.yokotenRank?.versions[0]
        ? toYokotenRank(version.yokotenRank.id, version.yokotenRank.versions[0])
        : null,
      employmentType: version.employmentType?.versions[0]
        ? toEmploymentType(version.employmentType.id, version.employmentType.versions[0])
        : null,
      workFrequency: version.workFrequency?.versions[0]
        ? toWorkFrequency(version.workFrequency.id, version.workFrequency.versions[0])
        : null,
      jobType: version.jobType?.versions[0]
        ? toJobType(version.jobType.id, version.jobType.versions[0])
        : null,
      involvedExternalPeople: version.involvedExternalPeople.flatMap((ext) => {
        const latestExtVersion = ext.versions[0];
        if (!latestExtVersion) return [];

        return [toExternalPerson(ext.id, latestExtVersion)];
      }),
      witnessExternalPeople: version.witnessExternalPeople.flatMap((ext) => {
        const latestExtVersion = ext.versions[0];
        if (!latestExtVersion) return [];

        return [toExternalPerson(ext.id, latestExtVersion)];
      }),
      classifications: version.classifications.flatMap((cls) => {
        const latestClsVersion = cls.versions[0];
        if (!latestClsVersion) return [];

        return [toClassification(cls.id, latestClsVersion)];
      }),
    }));

    return { success: true, data: mappedVersions };
  },
);

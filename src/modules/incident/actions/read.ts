"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { LATEST_VERSION_ORDER_BY } from "@/lib/util";
import { getClassifications } from "@/modules/classification/actions/read";
import { toClassification } from "@/modules/classification/util";
import { getDegreeOfInjuries } from "@/modules/degree-of-injury/actions/read";
import { toDegreeOfInjury } from "@/modules/degree-of-injury/util";
import { getDepartments } from "@/modules/department/actions/read";
import { toDepartment } from "@/modules/department/util";
import { getEmployees } from "@/modules/employee/actions/read";
import { getEmploymentTypes } from "@/modules/employment-type/actions/read";
import { toEmploymentType } from "@/modules/employment-type/util";
import { getExternalPeople } from "@/modules/external-person/actions/read";
import { toExternalPerson } from "@/modules/external-person/util";
import { getFiles } from "@/modules/file/actions/read";
import type {
  IncidentFormData,
  IncidentVersion,
  IncidentWithCreatorDepartmentInvolvedPeopleSeverity,
  IncidentWithDetails,
} from "@/modules/incident/types";
import { toIncident } from "@/modules/incident/util";
import { getJobTypes } from "@/modules/job-type/actions/read";
import { toJobType } from "@/modules/job-type/util";
import { getOperationProcedures } from "@/modules/operation-procedure/actions/read";
import { toOperationProcedure } from "@/modules/operation-procedure/util";
import { getSeverities } from "@/modules/severity/actions/read";
import { toSeverity } from "@/modules/severity/util";
import { getShopAxes } from "@/modules/shop-axis/actions/read";
import { toShopAxis } from "@/modules/shop-axis/util";
import { getWorkClassifications } from "@/modules/work-classification/actions/read";
import { toWorkClassification } from "@/modules/work-classification/util";
import { getWorkFrequencies } from "@/modules/work-frequency/actions/read";
import { toWorkFrequency } from "@/modules/work-frequency/util";
import { getYokotenRanks } from "@/modules/yokoten-rank/actions/read";
import { toYokotenRank } from "@/modules/yokoten-rank/util";

export const getIncidents = cache(
  async (): Promise<ActionResponse<IncidentWithCreatorDepartmentInvolvedPeopleSeverity[]>> => {
    if (!(await hasPermissions({ incident: ["read"] }))) forbidden();

    try {
      const incidents = await prisma.incident.findMany({
        include: {
          versions: {
            orderBy: LATEST_VERSION_ORDER_BY,
            take: 1,
            include: {
              updater: { include: { roles: true } },
              severity: {
                include: {
                  versions: {
                    orderBy: LATEST_VERSION_ORDER_BY,
                    take: 1,
                  },
                },
              },
              involvedEmployees: { include: { roles: true } },
              involvedExternalPeople: {
                include: {
                  versions: {
                    orderBy: LATEST_VERSION_ORDER_BY,
                    take: 1,
                  },
                },
              },
              department: {
                include: {
                  versions: {
                    orderBy: LATEST_VERSION_ORDER_BY,
                    take: 1,
                  },
                },
              },
            },
          },
        },
      });

      const mappedIncidents = incidents
        .flatMap((incident) => {
          const latestVersion = incident.versions[0];
          if (!latestVersion || !latestVersion.active) return [];

          const latestDepartmentVersion = latestVersion.department.versions[0];

          return [
            {
              ...toIncident(incident.id, latestVersion),
              updatedAt: latestVersion.updatedAt,
              updatedBy: latestVersion.updatedBy,
              updater: latestVersion.updater,
              department: latestDepartmentVersion
                ? toDepartment(latestVersion.department.id, latestDepartmentVersion)
                : { id: latestVersion.department.id, code: "", name: "" },
              severity: latestVersion.severity?.versions[0]
                ? toSeverity(latestVersion.severity.id, latestVersion.severity.versions[0])
                : null,
              involvedEmployees: latestVersion.involvedEmployees,
              involvedExternalPeople: latestVersion.involvedExternalPeople.flatMap(
                (externalPerson) => {
                  const latestExtVersion = externalPerson.versions[0];
                  if (!latestExtVersion) return [];

                  return [toExternalPerson(externalPerson.id, latestExtVersion)];
                },
              ),
            },
          ];
        })
        .sort((a, b) => b.incidentDateTime.getTime() - a.incidentDateTime.getTime());

      return { success: true, data: mappedIncidents };
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener los incidentes",
          errors: [error],
        },
      };
    }
  },
);

export const getIncident = cache(
  async (title: string): Promise<ActionResponse<IncidentWithDetails>> => {
    if (!(await hasPermissions({ incident: ["read"] }))) forbidden();

    let incident;

    try {
      const versionMatch = await prisma.incidentVersion.findFirst({
        where: { title },
        orderBy: LATEST_VERSION_ORDER_BY,
        select: { incidentId: true },
      });

      if (!versionMatch) notFound();

      incident = await prisma.incident.findUnique({
        where: { id: versionMatch.incidentId },
        include: {
          versions: {
            orderBy: LATEST_VERSION_ORDER_BY,
            take: 1,
            include: {
              updater: { include: { roles: true } },
              severity: {
                include: {
                  versions: {
                    orderBy: LATEST_VERSION_ORDER_BY,
                    take: 1,
                  },
                },
              },
              department: {
                include: {
                  versions: {
                    orderBy: LATEST_VERSION_ORDER_BY,
                    take: 1,
                  },
                },
              },
              manager: { include: { roles: true } },
              involvedEmployees: { include: { roles: true } },
              involvedExternalPeople: {
                include: {
                  versions: {
                    orderBy: LATEST_VERSION_ORDER_BY,
                    take: 1,
                  },
                },
              },
              attachments: true,
              classifications: {
                include: {
                  versions: {
                    orderBy: LATEST_VERSION_ORDER_BY,
                    take: 1,
                  },
                },
              },
              witnessEmployees: { include: { roles: true } },
              witnessExternalPeople: {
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
            },
          },
        },
      });
    } catch (error) {
      return {
        success: false,
        data: {
          message: "Error al obtener el incidente",
          errors: [error],
        },
      };
    }

    const latestVersion = incident?.versions[0];
    if (!incident || !latestVersion) notFound();

    const latestDepartmentVersion = latestVersion.department.versions[0];

    const mappedIncident: IncidentWithDetails = {
      ...toIncident(incident.id, latestVersion),
      active: latestVersion.active,
      updatedAt: latestVersion.updatedAt,
      updatedBy: latestVersion.updatedBy,
      updater: latestVersion.updater,
      manager: latestVersion.manager,
      involvedEmployees: latestVersion.involvedEmployees,
      witnessEmployees: latestVersion.witnessEmployees,
      attachments: latestVersion.attachments,
      department: latestDepartmentVersion
        ? toDepartment(latestVersion.department.id, latestDepartmentVersion)
        : { id: latestVersion.department.id, code: "", name: "" },
      severity: latestVersion.severity?.versions[0]
        ? toSeverity(latestVersion.severity.id, latestVersion.severity.versions[0])
        : null,
      involvedExternalPeople: latestVersion.involvedExternalPeople.flatMap((externalPerson) => {
        const latestExtVersion = externalPerson.versions[0];
        if (!latestExtVersion) return [];

        return [toExternalPerson(externalPerson.id, latestExtVersion)];
      }),
      witnessExternalPeople: latestVersion.witnessExternalPeople.flatMap((externalPerson) => {
        const latestExtVersion = externalPerson.versions[0];
        if (!latestExtVersion) return [];

        return [toExternalPerson(externalPerson.id, latestExtVersion)];
      }),
      classifications: latestVersion.classifications.flatMap((classification) => {
        const latestClsVersion = classification.versions[0];
        if (!latestClsVersion) return [];

        return [toClassification(classification.id, latestClsVersion)];
      }),
      shopAxis: latestVersion.shopAxis?.versions[0]
        ? toShopAxis(latestVersion.shopAxis.id, latestVersion.shopAxis.versions[0])
        : null,
      operationProcedure: latestVersion.operationProcedure?.versions[0]
        ? toOperationProcedure(
            latestVersion.operationProcedure.id,
            latestVersion.operationProcedure.versions[0],
          )
        : null,
      workClassification: latestVersion.workClassification?.versions[0]
        ? toWorkClassification(
            latestVersion.workClassification.id,
            latestVersion.workClassification.versions[0],
          )
        : null,
      degreeOfInjury: latestVersion.degreeOfInjury?.versions[0]
        ? toDegreeOfInjury(
            latestVersion.degreeOfInjury.id,
            latestVersion.degreeOfInjury.versions[0],
          )
        : null,
      yokotenRank: latestVersion.yokotenRank?.versions[0]
        ? toYokotenRank(latestVersion.yokotenRank.id, latestVersion.yokotenRank.versions[0])
        : null,
      employmentType: latestVersion.employmentType?.versions[0]
        ? toEmploymentType(
            latestVersion.employmentType.id,
            latestVersion.employmentType.versions[0],
          )
        : null,
      workFrequency: latestVersion.workFrequency?.versions[0]
        ? toWorkFrequency(latestVersion.workFrequency.id, latestVersion.workFrequency.versions[0])
        : null,
      jobType: latestVersion.jobType?.versions[0]
        ? toJobType(latestVersion.jobType.id, latestVersion.jobType.versions[0])
        : null,
    };

    return { success: true, data: mappedIncident };
  },
);

export const getIncidentVersions = cache(
  async (id: number): Promise<ActionResponse<IncidentVersion[]>> => {
    if (!(await hasPermissions({ incident: ["read"] }))) forbidden();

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

export const getIncidentFormData = cache(async (): Promise<ActionResponse<IncidentFormData>> => {
  const [canCreate, canUpdate] = await Promise.all([
    hasPermissions({ incident: ["create"] }),
    hasPermissions({ incident: ["update"] }),
  ]);

  if (
    (!canCreate && !canUpdate) ||
    !(await hasPermissions({
      classification: ["read"],
      "degree-of-injury": ["read"],
      department: ["read"],
      employee: ["read"],
      "employment-type": ["read"],
      "external-person": ["read"],
      file: ["read"],
      "job-type": ["read"],
      "operation-procedure": ["read"],
      severity: ["read"],
      "shop-axis": ["read"],
      "work-classification": ["read"],
      "work-frequency": ["read"],
      "yokoten-rank": ["read"],
    }))
  ) {
    forbidden();
  }

  const [
    employeesResponse,
    externalPeopleResponse,
    severitiesResponse,
    shopAxesResponse,
    operationProceduresResponse,
    workClassificationsResponse,
    degreeOfInjuriesResponse,
    yokotenRanksResponse,
    employmentTypesResponse,
    workFrequenciesResponse,
    jobTypesResponse,
    classificationsResponse,
    filesResponse,
    departmentsResponse,
  ] = await Promise.all([
    getEmployees(),
    getExternalPeople(),
    getSeverities(),
    getShopAxes(),
    getOperationProcedures(),
    getWorkClassifications(),
    getDegreeOfInjuries(),
    getYokotenRanks(),
    getEmploymentTypes(),
    getWorkFrequencies(),
    getJobTypes(),
    getClassifications(),
    getFiles(),
    getDepartments(),
  ]);

  if (!employeesResponse.success) return employeesResponse;
  if (!externalPeopleResponse.success) return externalPeopleResponse;
  if (!severitiesResponse.success) return severitiesResponse;
  if (!shopAxesResponse.success) return shopAxesResponse;
  if (!operationProceduresResponse.success) return operationProceduresResponse;
  if (!workClassificationsResponse.success) return workClassificationsResponse;
  if (!degreeOfInjuriesResponse.success) return degreeOfInjuriesResponse;
  if (!yokotenRanksResponse.success) return yokotenRanksResponse;
  if (!employmentTypesResponse.success) return employmentTypesResponse;
  if (!workFrequenciesResponse.success) return workFrequenciesResponse;
  if (!jobTypesResponse.success) return jobTypesResponse;
  if (!classificationsResponse.success) return classificationsResponse;
  if (!filesResponse.success) return filesResponse;
  if (!departmentsResponse.success) return departmentsResponse;

  return {
    success: true,
    data: {
      classifications: classificationsResponse.data,
      degreeOfInjuries: degreeOfInjuriesResponse.data,
      departments: departmentsResponse.data,
      employees: employeesResponse.data,
      employmentTypes: employmentTypesResponse.data,
      externalPeople: externalPeopleResponse.data,
      files: filesResponse.data,
      jobTypes: jobTypesResponse.data,
      operationProcedures: operationProceduresResponse.data,
      severities: severitiesResponse.data,
      shopAxes: shopAxesResponse.data,
      workClassifications: workClassificationsResponse.data,
      workFrequencies: workFrequenciesResponse.data,
      yokotenRanks: yokotenRanksResponse.data,
    },
  };
});

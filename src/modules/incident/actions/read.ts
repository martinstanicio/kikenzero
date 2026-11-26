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
  IncidentWithCreatorDepartmentInvolvedPeopleSeverity,
  IncidentWithDetails,
} from "@/modules/incident/types";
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
        where: { deletedAt: null },
        include: {
          creator: { include: { roles: true } },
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
        orderBy: {
          incidentDateTime: "desc",
        },
      });

      const mappedIncidents = incidents.map((incident) => {
        const latestDepartmentVersion = incident.department.versions[0];

        return {
          ...incident,
          department: latestDepartmentVersion
            ? toDepartment(incident.department.id, latestDepartmentVersion)
            : { id: incident.department.id, code: "", name: "" },
          severity: incident.severity?.versions[0]
            ? toSeverity(incident.severity.id, incident.severity.versions[0])
            : null,
          involvedExternalPeople: incident.involvedExternalPeople.flatMap((externalPerson) => {
            const latestVersion = externalPerson.versions[0];
            if (!latestVersion) return [];

            return [toExternalPerson(externalPerson.id, latestVersion)];
          }),
        };
      });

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
      incident = await prisma.incident.findFirst({
        where: { title },
        include: {
          creator: { include: { roles: true } },
          deleter: { include: { roles: true } },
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

    if (!incident) notFound();

    const latestDepartmentVersion = incident.department.versions[0];

    const mappedIncident: IncidentWithDetails = {
      ...incident,
      department: latestDepartmentVersion
        ? toDepartment(incident.department.id, latestDepartmentVersion)
        : { id: incident.department.id, code: "", name: "" },
      severity: incident.severity?.versions[0]
        ? toSeverity(incident.severity.id, incident.severity.versions[0])
        : null,
      involvedExternalPeople: incident.involvedExternalPeople.flatMap((externalPerson) => {
        const latestVersion = externalPerson.versions[0];
        if (!latestVersion) return [];

        return [toExternalPerson(externalPerson.id, latestVersion)];
      }),
      witnessExternalPeople: incident.witnessExternalPeople.flatMap((externalPerson) => {
        const latestVersion = externalPerson.versions[0];
        if (!latestVersion) return [];

        return [toExternalPerson(externalPerson.id, latestVersion)];
      }),
      classifications: incident.classifications.flatMap((classification) => {
        const latestVersion = classification.versions[0];
        if (!latestVersion) return [];

        return [toClassification(classification.id, latestVersion)];
      }),
      shopAxis: incident.shopAxis?.versions[0]
        ? toShopAxis(incident.shopAxis.id, incident.shopAxis.versions[0])
        : null,
      operationProcedure: incident.operationProcedure?.versions[0]
        ? toOperationProcedure(
            incident.operationProcedure.id,
            incident.operationProcedure.versions[0],
          )
        : null,
      workClassification: incident.workClassification?.versions[0]
        ? toWorkClassification(
            incident.workClassification.id,
            incident.workClassification.versions[0],
          )
        : null,
      degreeOfInjury: incident.degreeOfInjury?.versions[0]
        ? toDegreeOfInjury(incident.degreeOfInjury.id, incident.degreeOfInjury.versions[0])
        : null,
      yokotenRank: incident.yokotenRank?.versions[0]
        ? toYokotenRank(incident.yokotenRank.id, incident.yokotenRank.versions[0])
        : null,
      employmentType: incident.employmentType?.versions[0]
        ? toEmploymentType(incident.employmentType.id, incident.employmentType.versions[0])
        : null,
      workFrequency: incident.workFrequency?.versions[0]
        ? toWorkFrequency(incident.workFrequency.id, incident.workFrequency.versions[0])
        : null,
      jobType: incident.jobType?.versions[0]
        ? toJobType(incident.jobType.id, incident.jobType.versions[0])
        : null,
    };

    return { success: true, data: mappedIncident };
  },
);

export const getIncidentFormData = cache(async (): Promise<ActionResponse<IncidentFormData>> => {
  if (
    !(await hasPermissions({
      classification: ["read"],
      "degree-of-injury": ["read"],
      department: ["read"],
      employee: ["read"],
      "employment-type": ["read"],
      "external-person": ["read"],
      file: ["read"],
      incident: ["create"],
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

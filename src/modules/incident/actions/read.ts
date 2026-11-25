"use server";

import { forbidden, notFound } from "next/navigation";
import { cache } from "react";

import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";
import type { ActionResponse } from "@/lib/types";
import { getClassifications } from "@/modules/classification/actions/read";
import { getDegreeOfInjuries } from "@/modules/degree-of-injury/actions/read";
import { getDepartments } from "@/modules/department/actions/read";
import { getEmployees } from "@/modules/employee/actions/read";
import { getEmploymentTypes } from "@/modules/employment-type/actions/read";
import { getExternalPeople } from "@/modules/external-person/actions/read";
import {
  LATEST_EXTERNAL_PERSON_VERSION_ORDER_BY,
  toExternalPerson,
} from "@/modules/external-person/util";
import { getFiles } from "@/modules/file/actions/read";
import type {
  IncidentFormData,
  IncidentWithCreatorDepartmentInvolvedPeopleSeverity,
  IncidentWithDetails,
} from "@/modules/incident/types";
import { getJobTypes } from "@/modules/job-type/actions/read";
import { getOperationProcedures } from "@/modules/operation-procedure/actions/read";
import { getActiveSeverities } from "@/modules/severity/actions/read";
import { getShopAxes } from "@/modules/shop-axis/actions/read";
import { getWorkClassifications } from "@/modules/work-classification/actions/read";
import { getWorkFrequencies } from "@/modules/work-frequency/actions/read";
import { getYokotenRanks } from "@/modules/yokoten-rank/actions/read";

export const getIncidents = cache(
  async (): Promise<ActionResponse<IncidentWithCreatorDepartmentInvolvedPeopleSeverity[]>> => {
    if (!(await hasPermissions({ incident: ["read"] }))) forbidden();

    try {
      const incidents = await prisma.incident.findMany({
        where: { deletedAt: null },
        include: {
          creator: { include: { roles: true } },
          severity: true,
          involvedEmployees: { include: { roles: true } },
          involvedExternalPeople: {
            include: {
              versions: {
                orderBy: LATEST_EXTERNAL_PERSON_VERSION_ORDER_BY,
                take: 1,
              },
            },
          },
          department: true,
        },
        orderBy: {
          incidentDateTime: "desc",
        },
      });

      const mappedIncidents = incidents.map((incident) => ({
        ...incident,
        involvedExternalPeople: incident.involvedExternalPeople.flatMap((externalPerson) => {
          const latestVersion = externalPerson.versions[0];
          if (!latestVersion) return [];

          return [toExternalPerson(externalPerson.id, latestVersion)];
        }),
      }));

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
          severity: true,
          department: true,
          manager: { include: { roles: true } },
          involvedEmployees: { include: { roles: true } },
          involvedExternalPeople: {
            include: {
              versions: {
                orderBy: LATEST_EXTERNAL_PERSON_VERSION_ORDER_BY,
                take: 1,
              },
            },
          },
          attachments: true,
          classifications: true,
          witnessEmployees: { include: { roles: true } },
          witnessExternalPeople: {
            include: {
              versions: {
                orderBy: LATEST_EXTERNAL_PERSON_VERSION_ORDER_BY,
                take: 1,
              },
            },
          },
          shopAxis: true,
          operationProcedure: true,
          workClassification: true,
          degreeOfInjury: true,
          yokotenRank: true,
          employmentType: true,
          workFrequency: true,
          jobType: true,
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

    const mappedIncident: IncidentWithDetails = {
      ...incident,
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
    getActiveSeverities(),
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

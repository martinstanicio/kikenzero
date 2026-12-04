import type { Metadata } from "next";
import { forbidden } from "next/navigation";

import { ActionForm } from "@/components/action/action-form";
import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { hasPermissions } from "@/lib/permissions";
import { getBosEvaluations } from "@/modules/bos-evaluation/actions/read";
import { getEmployees } from "@/modules/employee/actions/read";
import { getFiles } from "@/modules/file/actions/read";
import { getIncidents } from "@/modules/incident/actions/read";
import { getQuickObservations } from "@/modules/quick-observation/actions/read";

export const metadata: Metadata = {
  title: "Nueva acción",
  description: "Crear una acción correctiva o preventiva",
};

function parseId(value: string | string[] | undefined) {
  const id = Number(Array.isArray(value) ? value[0] : value);

  return Number.isSafeInteger(id) && id > 0 ? id : undefined;
}

export default async function NewActionPage({ searchParams }: PageProps<"/acciones/nueva">) {
  if (!(await hasPermissions({ action: ["create"] }))) {
    forbidden();
  }

  const [
    employeeResponse,
    incidentResponse,
    observationResponse,
    bosEvaluationResponse,
    fileResponse,
    params,
  ] = await Promise.all([
    getEmployees(),
    getIncidents(),
    getQuickObservations(),
    getBosEvaluations(),
    getFiles(),
    searchParams,
  ]);

  if (!employeeResponse.success) throw new Error(employeeResponse.data.message);

  if (!incidentResponse.success) throw new Error(incidentResponse.data.message);

  if (!observationResponse.success) throw new Error(observationResponse.data.message);

  if (!bosEvaluationResponse.success) throw new Error(bosEvaluationResponse.data.message);

  if (!fileResponse.success) throw new Error(fileResponse.data.message);

  const incidentId = parseId(params.incidentId);
  const quickObservationId = parseId(params.quickObservationId);
  const bosEvaluationId = parseId(params.bosEvaluationId);

  return (
    <>
      <BreadcrumbTitle title="Nueva acción" />
      <ActionForm
        bosEvaluations={bosEvaluationResponse.data}
        employees={employeeResponse.data.filter((employee) => employee.active)}
        files={fileResponse.data}
        incidents={incidentResponse.data}
        initialBosEvaluationIds={bosEvaluationId ? [bosEvaluationId] : []}
        initialIncidentIds={incidentId ? [incidentId] : []}
        initialQuickObservationIds={quickObservationId ? [quickObservationId] : []}
        quickObservations={observationResponse.data.filter(
          (observation) => observation.status === "aprobado" && !observation.deletedAt,
        )}
      />
    </>
  );
}

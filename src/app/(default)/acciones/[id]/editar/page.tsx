import type { Metadata } from "next";
import { forbidden, notFound } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { ActionForm } from "@/components/action/action-form";
import type { BosEvaluationItemData } from "@/components/bos/bos-evaluation-item";
import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import type { IncidentItemData } from "@/components/incident/incident-item";
import { hasPermissions } from "@/lib/permissions";
import { getAction } from "@/modules/action/actions/read";
import { formatActionCode, isActionStatus } from "@/modules/action/presentation";
import { getBosEvaluations } from "@/modules/bos-evaluation/actions/read";
import { getEmployees } from "@/modules/employee/actions/read";
import type { EmployeeWithDetails } from "@/modules/employee/types";
import { getFiles } from "@/modules/file/actions/read";
import { getIncidents } from "@/modules/incident/actions/read";
import { getQuickObservations } from "@/modules/quick-observation/actions/read";
import type { QuickObservationWithDetails } from "@/modules/quick-observation/types";

export const metadata: Metadata = {
  title: "Modificar acción",
  description: "Modificar los datos de una acción",
};

export default async function EditActionPage({ params }: PageProps<"/acciones/[id]/editar">) {
  if (!(await hasPermissions({ action: ["read"] }))) forbidden();

  const { id } = await params;
  const actionId = Number(id);

  if (!Number.isSafeInteger(actionId) || actionId <= 0) notFound();

  const [response, user, canEditAll, canReview] = await Promise.all([
    getAction(actionId),
    getCurrentUser(),
    hasPermissions({ action: ["update"] }),
    hasPermissions({ action: ["review"] }),
  ]);

  if (!response.success) throw new Error(response.data.message);

  const action = response.data;

  if (!isActionStatus(action.state)) {
    throw new Error(`Estado de acción desconocido: ${action.state}`);
  }

  const isEditableState = action.state === "abierta" || action.state === "rechazada";
  const isResponsible = action.responsibles.some(
    (responsible) => responsible.id === Number(user.id),
  );
  const mayEditAll = canEditAll;

  if (!isEditableState || (!mayEditAll && (!isResponsible || canReview))) forbidden();

  const fileResponse = await getFiles();

  if (!fileResponse.success) throw new Error(fileResponse.data.message);

  let employees: EmployeeWithDetails[] = [];
  let incidents: IncidentItemData[] = [];
  let quickObservations: QuickObservationWithDetails[] = [];
  let bosEvaluations: BosEvaluationItemData[] = [];

  if (mayEditAll) {
    const [employeeResponse, incidentResponse, observationResponse, bosEvaluationResponse] =
      await Promise.all([
        getEmployees(),
        getIncidents(),
        getQuickObservations(),
        getBosEvaluations(),
      ]);

    if (!employeeResponse.success) throw new Error(employeeResponse.data.message);

    if (!incidentResponse.success) throw new Error(incidentResponse.data.message);

    if (!observationResponse.success) throw new Error(observationResponse.data.message);

    if (!bosEvaluationResponse.success) throw new Error(bosEvaluationResponse.data.message);

    employees = employeeResponse.data.filter((employee) => employee.active);
    incidents = incidentResponse.data;
    quickObservations = observationResponse.data.filter(
      (observation) => observation.status === "aprobado" && !observation.deletedAt,
    );
    bosEvaluations = bosEvaluationResponse.data;
  }

  return (
    <>
      <BreadcrumbTitle title={`Modificar ${formatActionCode(action.id)}`} />
      <ActionForm
        action={action}
        bosEvaluations={bosEvaluations}
        canEditAll={mayEditAll}
        employees={employees}
        files={fileResponse.data}
        incidents={incidents}
        quickObservations={quickObservations}
      />
    </>
  );
}

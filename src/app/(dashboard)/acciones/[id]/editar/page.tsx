import type { Metadata } from "next";
import { forbidden, notFound } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { ActionForm } from "@/components/action/action-form";
import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import type { IncidentItemData } from "@/components/incident/incident-item";
import { hasPermissions } from "@/lib/permissions";
import { getAction } from "@/modules/action/actions/read";
import { isActionStatus } from "@/modules/action/presentation";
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
  const version = action.versions[0];
  const state = action.states[0]?.state;

  if (!version || !state) notFound();

  if (!isActionStatus(state)) throw new Error(`Estado de acción desconocido: ${state}`);

  const isEditableState = state === "abierta" || state === "rechazada";
  const isResponsible = version.responsibles.some(
    (responsible) => responsible.id === Number(user.id),
  );
  const mayEditAll = canEditAll;

  if (!isEditableState || (!mayEditAll && (!isResponsible || canReview))) forbidden();

  const fileResponse = await getFiles();

  if (!fileResponse.success) throw new Error(fileResponse.data.message);

  let employees: EmployeeWithDetails[] = [];
  let incidents: IncidentItemData[] = [];
  let quickObservations: QuickObservationWithDetails[] = [];

  if (mayEditAll) {
    const [employeeResponse, incidentResponse, observationResponse] = await Promise.all([
      getEmployees(),
      getIncidents(),
      getQuickObservations(),
    ]);

    if (!employeeResponse.success) throw new Error(employeeResponse.data.message);

    if (!incidentResponse.success) throw new Error(incidentResponse.data.message);

    if (!observationResponse.success) throw new Error(observationResponse.data.message);

    employees = employeeResponse.data.filter((employee) => employee.active);
    incidents = incidentResponse.data;
    quickObservations = observationResponse.data.filter(
      (observation) => observation.status === "aprobado" && !observation.deletedAt,
    );
  }

  return (
    <>
      <BreadcrumbTitle title={`Modificar ${action.code}`} />
      <ActionForm
        action={action}
        canEditAll={mayEditAll}
        employees={employees}
        files={fileResponse.data}
        incidents={incidents}
        quickObservations={quickObservations}
      />
    </>
  );
}

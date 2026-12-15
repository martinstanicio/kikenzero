import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden, redirect } from "next/navigation";

import { ActionRelatedActions } from "@/components/action/action-related-actions";
import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { IncidentActions } from "@/components/incident/incident-actions";
import { IncidentAttachments } from "@/components/incident/incident-attachments";
import { IncidentDetails } from "@/components/incident/incident-details";
import { IncidentHistory } from "@/components/incident/incident-history";
import { IncidentIntroduction } from "@/components/incident/incident-introduction";
import { IncidentPeople } from "@/components/incident/incident-people";
import { Button } from "@/components/ui/button";
import { hasPermissions } from "@/lib/permissions";
import { hasCurrentActionOrigin } from "@/modules/action/util";
import { getIncidentVersions } from "@/modules/incident/actions/history";
import { getIncident } from "@/modules/incident/actions/read";

export async function generateMetadata({
  params,
}: PageProps<"/incidentes/[code]">): Promise<Metadata> {
  if (!(await hasPermissions({ incident: ["read"] }))) forbidden();

  const { code } = await params;

  return {
    title: `Incidente ${code}`,
    description: `Detalle del incidente ${code}`,
  };
}

export default async function IncidentPage({ params }: PageProps<"/incidentes/[code]">) {
  if (!(await hasPermissions({ incident: ["read"] }))) forbidden();

  const { code } = await params;
  const response = await getIncident(code);

  if (!response.success) throw new Error(response.data.message);

  const incident = response.data;

  if (incident.code !== code) {
    redirect(`/incidentes/${incident.code}`);
  }

  const [canUpdate, canDeactivate, canReactivate, canViewHistory, hasLinkedActions] =
    await Promise.all([
      hasPermissions({ incident: ["update"] }),
      hasPermissions({ incident: ["deactivate"] }),
      hasPermissions({ incident: ["reactivate"] }),
      hasPermissions({ incident: ["history"] }),
      incident.active ? hasCurrentActionOrigin({ incidentId: incident.id }) : false,
    ]);

  const versionsResponse = canViewHistory ? await getIncidentVersions(incident.id) : null;

  if (versionsResponse && !versionsResponse.success) throw new Error(versionsResponse.data.message);

  const versions = versionsResponse?.success ? versionsResponse.data : [];

  return (
    <>
      <BreadcrumbTitle title={incident.code} />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Button
          className="w-full sm:w-auto"
          nativeButton={false}
          render={<Link href="/incidentes" />}
          size="sm"
          variant="outline"
        >
          <IconArrowLeft />
          <span>Volver a incidentes</span>
        </Button>

        <IncidentActions
          active={incident.active}
          canDeactivate={canDeactivate && !hasLinkedActions}
          canReactivate={canReactivate}
          canUpdate={canUpdate}
          incident={incident}
        />
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <IncidentIntroduction incident={incident} />
        <div className="flex flex-col gap-6">
          <IncidentPeople incident={incident} />
          {canViewHistory && <IncidentHistory versions={versions} />}
        </div>
        <IncidentDetails className="lg:col-span-2" incident={incident} />
        <IncidentAttachments className="lg:col-span-2" attachments={incident.attachments} />
        <ActionRelatedActions
          canCreateForSource={incident.active}
          createHref={`/acciones/nueva?incidentId=${incident.id}`}
          incidentId={incident.id}
        />
      </div>
    </>
  );
}

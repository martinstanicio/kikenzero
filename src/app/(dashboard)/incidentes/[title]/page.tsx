import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { IncidentDeleteButton } from "@/components/incident-delete-button";
import { IncidentDetails } from "@/components/incident/incident-details";
import { IncidentIntroduction } from "@/components/incident/incident-introduction";
import { IncidentPeople } from "@/components/incident/incident-people";
import { Button } from "@/components/ui/button";
import { hasPermissions } from "@/lib/has-permissions";
import { getIncident } from "@/modules/incident/actions/read";

export async function generateMetadata({
  params,
}: PageProps<"/incidentes/[title]">): Promise<Metadata> {
  if (!(await hasPermissions({ incident: ["read"] }))) forbidden();

  const { title } = await params;

  return {
    title: `${title} | Kikenzero`,
    description: `Detalle del incidente ${title}`,
  };
}

export default async function IncidentPage({ params }: PageProps<"/incidentes/[title]">) {
  if (!(await hasPermissions({ incident: ["read"] }))) forbidden();

  const { title } = await params;
  const [response, user, canDelete] = await Promise.all([
    getIncident(title),
    getCurrentUser(),
    hasPermissions({ incident: ["delete"] }),
  ]);

  if (!response.success) throw new Error(response.data.message);

  const incident = response.data;

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <BreadcrumbTitle title={incident.title} />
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

        {!incident.deletedAt && canDelete && (
          <IncidentDeleteButton currentUserId={Number(user.id)} incidentId={incident.id} />
        )}
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <IncidentIntroduction className="flex-1" incident={incident} />
        <IncidentPeople className="flex-1" incident={incident} />
        <IncidentDetails className="flex-1 lg:col-span-2" incident={incident} />
      </div>
    </div>
  );
}

import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden, notFound } from "next/navigation";

import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { ExternalPersonActions } from "@/components/external-person/external-person-actions";
import { ExternalPersonHistory } from "@/components/external-person/external-person-history";
import { ExternalPersonIntroduction } from "@/components/external-person/external-person-introduction";
import { ExternalPersonParticipation } from "@/components/external-person/external-person-participation";
import { Button } from "@/components/ui/button";
import { hasPermissions } from "@/lib/permissions";
import { getExternalPersonVersions } from "@/modules/external-person/actions/history";
import {
  getExternalPerson,
  getExternalPersonParticipation,
  getExternalPersonUsageCount,
} from "@/modules/external-person/actions/read";

export async function generateMetadata({
  params,
}: PageProps<"/personas-externas/[id]">): Promise<Metadata> {
  if (!(await hasPermissions({ "external-person": ["read"] }))) forbidden();

  const { id } = await params;
  const personId = Number(id);

  if (!Number.isInteger(personId) || personId <= 0) notFound();

  const response = await getExternalPerson(personId);

  if (!response.success) throw new Error(response.data.message);

  const person = response.data;

  return {
    title: `${person.name} (#${personId})`,
    description: `Detalle de la persona externa ${person.name} (#${personId})`,
  };
}

export default async function ExternalPersonPage({ params }: PageProps<"/personas-externas/[id]">) {
  if (!(await hasPermissions({ "external-person": ["read"] }))) forbidden();

  const { id } = await params;
  const personId = Number(id);

  if (!Number.isInteger(personId) || personId <= 0) notFound();

  const [
    personResponse,
    usageCountResponse,
    participationResponse,
    canUpdate,
    canDeactivate,
    canReactivate,
    canDelete,
    canViewHistory,
  ] = await Promise.all([
    getExternalPerson(personId),
    getExternalPersonUsageCount(personId),
    getExternalPersonParticipation(personId),
    hasPermissions({ "external-person": ["update"] }),
    hasPermissions({ "external-person": ["deactivate"] }),
    hasPermissions({ "external-person": ["reactivate"] }),
    hasPermissions({ "external-person": ["delete"] }),
    hasPermissions({ "external-person": ["history"] }),
  ]);

  if (!personResponse.success) throw new Error(personResponse.data.message);
  if (!usageCountResponse.success) throw new Error(usageCountResponse.data.message);
  if (!participationResponse.success) throw new Error(participationResponse.data.message);

  const person = personResponse.data;
  const usageCount = usageCountResponse.data;

  const versionsResponse = canViewHistory ? await getExternalPersonVersions(personId) : null;

  if (versionsResponse && !versionsResponse.success) throw new Error(versionsResponse.data.message);

  const versions = versionsResponse?.success ? versionsResponse.data : [];

  return (
    <>
      <BreadcrumbTitle title={person.name} />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Button
          className="w-full sm:w-auto"
          nativeButton={false}
          render={<Link href="/personas-externas" />}
          size="sm"
          variant="outline"
        >
          <IconArrowLeft />
          <span>Volver a personas externas</span>
        </Button>

        <ExternalPersonActions
          active={person.active}
          canDeactivate={canDeactivate}
          canDelete={canDelete}
          canReactivate={canReactivate}
          canUpdate={canUpdate}
          externalPerson={person}
          usageCount={usageCount}
        />
      </div>

      <div className="flex gap-6 max-lg:flex-col lg:items-start">
        <div className="flex flex-1 flex-col gap-6">
          <ExternalPersonIntroduction active={person.active} person={person} />
          {canViewHistory && <ExternalPersonHistory versions={versions} />}
        </div>

        <ExternalPersonParticipation participation={participationResponse.data} />
      </div>
    </>
  );
}

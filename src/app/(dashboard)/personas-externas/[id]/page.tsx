import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden, notFound } from "next/navigation";

import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { ExternalPersonActions } from "@/components/external-person/external-person-actions";
import { ExternalPersonHistory } from "@/components/external-person/external-person-history";
import { ExternalPersonIntroduction } from "@/components/external-person/external-person-introduction";
import { Button } from "@/components/ui/button";
import { hasPermissions } from "@/lib/has-permissions";
import { getExternalPersonVersions } from "@/modules/external-person/actions/read";
import { toExternalPerson } from "@/modules/external-person/util";

export async function generateMetadata({
  params,
}: PageProps<"/personas-externas/[id]">): Promise<Metadata> {
  if (!(await hasPermissions({ "external-person": ["read"] }))) forbidden();

  const { id } = await params;
  const personId = Number(id);

  if (!Number.isInteger(personId) || personId <= 0) notFound();

  const response = await getExternalPersonVersions(personId);

  if (!response.success) throw new Error(response.data.message);

  const latestVersion = response.data[0];

  if (!latestVersion) notFound();

  return {
    title: `${latestVersion.name} (#${personId})`,
    description: `Detalle de la persona externa ${latestVersion.name} (#${personId})`,
  };
}

export default async function ExternalPersonPage({ params }: PageProps<"/personas-externas/[id]">) {
  if (!(await hasPermissions({ "external-person": ["read"] }))) forbidden();

  const { id } = await params;
  const personId = Number(id);

  if (!Number.isInteger(personId) || personId <= 0) notFound();

  const [response, canUpdate, canDelete, canRestore] = await Promise.all([
    getExternalPersonVersions(personId),
    hasPermissions({ "external-person": ["update"] }),
    hasPermissions({ "external-person": ["delete"] }),
    hasPermissions({ "external-person": ["restore"] }),
  ]);

  if (!response.success) throw new Error(response.data.message);

  const versions = response.data;
  const latestVersion = versions[0];

  if (!latestVersion) notFound();

  const person = toExternalPerson(personId, latestVersion);

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <BreadcrumbTitle title={person.name} />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Button
          className="w-full sm:w-auto"
          nativeButton={false}
          render={<Link href="/personas-externas" />}
          size="sm"
          variant="outline"
        >
          <IconArrowLeft data-icon="inline-start" />
          <span>Volver a personas externas</span>
        </Button>

        <ExternalPersonActions
          active={latestVersion.active}
          canDelete={canDelete}
          canRestore={canRestore}
          canUpdate={canUpdate}
          externalPerson={person}
        />
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <ExternalPersonIntroduction
          active={latestVersion.active}
          className="flex-1"
          person={person}
        />
        <ExternalPersonHistory className="flex-1" versions={versions} />
      </div>
    </div>
  );
}

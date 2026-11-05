import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden } from "next/navigation";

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
  const response = await getIncident(title);

  if (!response.success) throw new Error(response.data.message);

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex items-center justify-between gap-4">
        <Button
          nativeButton={false}
          render={<Link href="/incidentes" />}
          size="sm"
          variant="outline"
        >
          <IconArrowLeft />
          <span>Volver a incidentes</span>
        </Button>
      </div>
    </div>
  );
}

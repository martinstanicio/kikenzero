import type { Metadata } from "next";
import { forbidden } from "next/navigation";

import { ExternalPersonList } from "@/components/external-person/external-person-list";
import { hasPermissions } from "@/lib/has-permissions";
import { getExternalPeople } from "@/modules/external-person/actions/read";

export const metadata: Metadata = {
  title: "Personas externas",
  description: "Listado de personas externas registradas en la planta.",
};

export default async function ExternalPeoplePage() {
  if (!(await hasPermissions({ "external-person": ["read"] }))) forbidden();

  const [canCreate, externalPeopleRes] = await Promise.all([
    hasPermissions({ "external-person": ["create"] }),
    getExternalPeople(),
  ]);

  const externalPeople = externalPeopleRes.success ? externalPeopleRes.data : [];

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Personas externas</h1>
        <p className="text-sm text-muted-foreground">
          Gestión de personas externas a la planta involucradas o testigos en incidentes.
        </p>
      </div>

      <ExternalPersonList canCreate={canCreate} externalPeople={externalPeople} />
    </div>
  );
}

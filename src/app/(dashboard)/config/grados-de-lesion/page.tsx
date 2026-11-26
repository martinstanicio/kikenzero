import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden } from "next/navigation";

import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { CatalogDataTable } from "@/components/catalog-data-table";
import { Button } from "@/components/ui/button";
import { hasPermissions } from "@/lib/has-permissions";
import { createDegreeOfInjury } from "@/modules/degree-of-injury/actions/create";
import { deactivateDegreeOfInjury } from "@/modules/degree-of-injury/actions/deactivate";
import { deleteDegreeOfInjury } from "@/modules/degree-of-injury/actions/delete";
import { reactivateDegreeOfInjury } from "@/modules/degree-of-injury/actions/reactivate";
import { getDegreeOfInjuriesWithCount } from "@/modules/degree-of-injury/actions/read";
import { updateDegreeOfInjury } from "@/modules/degree-of-injury/actions/update";
import type { DegreeOfInjuryForm } from "@/modules/degree-of-injury/types";

export const metadata: Metadata = {
  title: "Grados de lesión",
  description: "Administración de los grados de lesión para incidentes.",
};

export default async function DegreeOfInjuryConfigPage() {
  if (!(await hasPermissions({ "degree-of-injury": ["read"] }))) forbidden();

  const [canCreate, canUpdate, canDeactivate, canReactivate, canDelete, response] =
    await Promise.all([
      hasPermissions({ "degree-of-injury": ["create"] }),
      hasPermissions({ "degree-of-injury": ["update"] }),
      hasPermissions({ "degree-of-injury": ["delete"] }),
      hasPermissions({ "degree-of-injury": ["deactivate"] }),
      hasPermissions({ "degree-of-injury": ["reactivate"] }),
      getDegreeOfInjuriesWithCount(),
    ]);

  const initialData = response.success
    ? response.data.map((item) => ({
        id: item.id,
        active: item.active,
        name: item.name,
        usageCount: item._count.incidents,
      }))
    : [];

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <BreadcrumbTitle title="Grados de lesión" />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Button
          className="w-full sm:w-auto"
          nativeButton={false}
          render={<Link href="/config" />}
          size="sm"
          variant="outline"
        >
          <IconArrowLeft />
          <span>Volver a configuración</span>
        </Button>
      </div>

      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Grados de lesión</h1>
        <p className="text-sm text-muted-foreground">
          Gestión de los niveles de grado de lesión registrados en incidentes.
        </p>
      </div>

      <CatalogDataTable<DegreeOfInjuryForm>
        canCreate={canCreate}
        canDelete={canDelete}
        canUpdate={canUpdate}
        createAction={createDegreeOfInjury}
        canDeactivate={canDeactivate}
        canReactivate={canReactivate}
        deactivateAction={deactivateDegreeOfInjury}
        deleteAction={deleteDegreeOfInjury}
        reactivateAction={reactivateDegreeOfInjury}
        entityLabel={{
          singular: "grado de lesión",
          article: "el",
          newButton: "Nuevo grado de lesión",
          usageSingular: "incidente",
          usagePlural: "incidentes",
        }}
        fields={[
          {
            name: "name",
            label: "Nombre",
            placeholder: "Ej: Sin lesión, Primeros auxilios",
            required: true,
            maxLength: 255,
          },
        ]}
        initialData={initialData}
        primaryField="name"
        updateAction={updateDegreeOfInjury}
      />
    </div>
  );
}

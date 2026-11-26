import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden } from "next/navigation";

import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { CatalogDataTable } from "@/components/catalog-data-table";
import { Button } from "@/components/ui/button";
import { hasPermissions } from "@/lib/has-permissions";
import { createWorkFrequency } from "@/modules/work-frequency/actions/create";
import { deactivateWorkFrequency } from "@/modules/work-frequency/actions/deactivate";
import { deleteWorkFrequency } from "@/modules/work-frequency/actions/delete";
import { reactivateWorkFrequency } from "@/modules/work-frequency/actions/reactivate";
import { getWorkFrequenciesWithCount } from "@/modules/work-frequency/actions/read";
import { updateWorkFrequency } from "@/modules/work-frequency/actions/update";
import type { WorkFrequencyForm } from "@/modules/work-frequency/types";

export const metadata: Metadata = {
  title: "Frecuencias de trabajo",
  description: "Administración de las frecuencias de trabajo para incidentes.",
};

export default async function WorkFrequencyConfigPage() {
  if (!(await hasPermissions({ "work-frequency": ["read"] }))) forbidden();

  const [canCreate, canUpdate, canDeactivate, canReactivate, canDelete, response] =
    await Promise.all([
      hasPermissions({ "work-frequency": ["create"] }),
      hasPermissions({ "work-frequency": ["update"] }),
      hasPermissions({ "work-frequency": ["delete"] }),
      hasPermissions({ "work-frequency": ["deactivate"] }),
      hasPermissions({ "work-frequency": ["reactivate"] }),
      getWorkFrequenciesWithCount(),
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
      <BreadcrumbTitle title="Frecuencias de trabajo" />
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
        <h1 className="text-2xl font-semibold tracking-tight">Frecuencias de trabajo</h1>
        <p className="text-sm text-muted-foreground">
          Gestión de las frecuencias con las que se ejecuta una tarea en incidentes.
        </p>
      </div>

      <CatalogDataTable<WorkFrequencyForm>
        canCreate={canCreate}
        canDelete={canDelete}
        canUpdate={canUpdate}
        createAction={createWorkFrequency}
        canDeactivate={canDeactivate}
        canReactivate={canReactivate}
        deactivateAction={deactivateWorkFrequency}
        deleteAction={deleteWorkFrequency}
        reactivateAction={reactivateWorkFrequency}
        entityLabel={{
          singular: "frecuencia de trabajo",
          article: "la",
          newButton: "Nueva frecuencia de trabajo",
          usageSingular: "incidente",
          usagePlural: "incidentes",
        }}
        fields={[
          {
            name: "name",
            label: "Nombre",
            placeholder: "Ej: Diaria, Semanal, Ocasional",
            required: true,
            maxLength: 255,
          },
        ]}
        initialData={initialData}
        primaryField="name"
        updateAction={updateWorkFrequency}
      />
    </div>
  );
}

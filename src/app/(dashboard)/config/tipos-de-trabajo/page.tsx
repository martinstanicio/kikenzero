import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden } from "next/navigation";

import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { CatalogDataTable } from "@/components/catalog-data-table";
import { Button } from "@/components/ui/button";
import { hasPermissions } from "@/lib/has-permissions";
import { createJobType } from "@/modules/job-type/actions/create";
import { deactivateJobType } from "@/modules/job-type/actions/deactivate";
import { deleteJobType } from "@/modules/job-type/actions/delete";
import { reactivateJobType } from "@/modules/job-type/actions/reactivate";
import { getJobTypesWithCount } from "@/modules/job-type/actions/read";
import { updateJobType } from "@/modules/job-type/actions/update";
import type { JobTypeForm } from "@/modules/job-type/types";

export const metadata: Metadata = {
  title: "Tipos de trabajo",
  description: "Administración de los tipos de trabajo para incidentes.",
};

export default async function JobTypeConfigPage() {
  if (!(await hasPermissions({ "job-type": ["read"] }))) forbidden();

  const [canCreate, canUpdate, canDeactivate, canReactivate, canDelete, response] =
    await Promise.all([
      hasPermissions({ "job-type": ["create"] }),
      hasPermissions({ "job-type": ["update"] }),
      hasPermissions({ "job-type": ["delete"] }),
      hasPermissions({ "job-type": ["deactivate"] }),
      hasPermissions({ "job-type": ["reactivate"] }),
      getJobTypesWithCount(),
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
      <BreadcrumbTitle title="Tipos de trabajo" />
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
        <h1 className="text-2xl font-semibold tracking-tight">Tipos de trabajo</h1>
        <p className="text-sm text-muted-foreground">
          Gestión de los tipos de trabajo realizados al momento de un incidente.
        </p>
      </div>

      <CatalogDataTable<JobTypeForm>
        canCreate={canCreate}
        canDelete={canDelete}
        canUpdate={canUpdate}
        createAction={createJobType}
        canDeactivate={canDeactivate}
        canReactivate={canReactivate}
        deactivateAction={deactivateJobType}
        deleteAction={deleteJobType}
        reactivateAction={reactivateJobType}
        entityLabel={{
          singular: "tipo de trabajo",
          article: "el",
          newButton: "Nuevo tipo de trabajo",
          usageSingular: "incidente",
          usagePlural: "incidentes",
        }}
        fields={[
          {
            name: "name",
            label: "Nombre",
            placeholder: "Ej: Rutinario, Mantenimiento",
            required: true,
            maxLength: 255,
          },
        ]}
        initialData={initialData}
        primaryField="name"
        updateAction={updateJobType}
      />
    </div>
  );
}

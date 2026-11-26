import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden } from "next/navigation";

import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { CatalogDataTable } from "@/components/catalog-data-table";
import { Button } from "@/components/ui/button";
import { hasPermissions } from "@/lib/has-permissions";
import { createEmploymentType } from "@/modules/employment-type/actions/create";
import { deactivateEmploymentType } from "@/modules/employment-type/actions/deactivate";
import { deleteEmploymentType } from "@/modules/employment-type/actions/delete";
import { reactivateEmploymentType } from "@/modules/employment-type/actions/reactivate";
import { getEmploymentTypesWithCount } from "@/modules/employment-type/actions/read";
import { updateEmploymentType } from "@/modules/employment-type/actions/update";
import type { EmploymentTypeForm } from "@/modules/employment-type/types";

export const metadata: Metadata = {
  title: "Tipos de empleo",
  description: "Administración de los tipos de empleo para incidentes.",
};

export default async function EmploymentTypeConfigPage() {
  if (!(await hasPermissions({ "employment-type": ["read"] }))) forbidden();

  const [canCreate, canUpdate, canDeactivate, canReactivate, canDelete, response] =
    await Promise.all([
      hasPermissions({ "employment-type": ["create"] }),
      hasPermissions({ "employment-type": ["update"] }),
      hasPermissions({ "employment-type": ["delete"] }),
      hasPermissions({ "employment-type": ["deactivate"] }),
      hasPermissions({ "employment-type": ["reactivate"] }),
      getEmploymentTypesWithCount(),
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
      <BreadcrumbTitle title="Tipos de empleo" />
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
        <h1 className="text-2xl font-semibold tracking-tight">Tipos de empleo</h1>
        <p className="text-sm text-muted-foreground">
          Gestión de las modalidades de empleo de las personas involucradas en incidentes.
        </p>
      </div>

      <CatalogDataTable<EmploymentTypeForm>
        canCreate={canCreate}
        canDelete={canDelete}
        canUpdate={canUpdate}
        createAction={createEmploymentType}
        canDeactivate={canDeactivate}
        canReactivate={canReactivate}
        deactivateAction={deactivateEmploymentType}
        deleteAction={deleteEmploymentType}
        reactivateAction={reactivateEmploymentType}
        entityLabel={{
          singular: "tipo de empleo",
          article: "el",
          newButton: "Nuevo tipo de empleo",
          usageSingular: "incidente",
          usagePlural: "incidentes",
        }}
        fields={[
          {
            name: "name",
            label: "Nombre",
            placeholder: "Ej: Efectivo, Contratista",
            required: true,
            maxLength: 255,
          },
        ]}
        initialData={initialData}
        primaryField="name"
        updateAction={updateEmploymentType}
      />
    </div>
  );
}

import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden } from "next/navigation";

import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { CatalogDataTable } from "@/components/catalog-data-table";
import { Button } from "@/components/ui/button";
import { hasPermissions } from "@/lib/has-permissions";
import { createDepartment } from "@/modules/department/actions/create";
import { deactivateDepartment } from "@/modules/department/actions/deactivate";
import { deleteDepartment } from "@/modules/department/actions/delete";
import { reactivateDepartment } from "@/modules/department/actions/reactivate";
import { getDepartmentsWithCount } from "@/modules/department/actions/read";
import { updateDepartment } from "@/modules/department/actions/update";
import type { DepartmentForm } from "@/modules/department/types";

export const metadata: Metadata = {
  title: "Departamentos",
  description: "Administración de los departamentos de la planta.",
};

export default async function DepartmentsConfigPage() {
  if (!(await hasPermissions({ department: ["read"] }))) forbidden();

  const [canCreate, canUpdate, canDeactivate, canReactivate, canDelete, response] =
    await Promise.all([
      hasPermissions({ department: ["create"] }),
      hasPermissions({ department: ["update"] }),
      hasPermissions({ department: ["delete"] }),
      hasPermissions({ department: ["deactivate"] }),
      hasPermissions({ department: ["reactivate"] }),
      getDepartmentsWithCount(),
    ]);

  const initialData = response.success
    ? response.data.map((item) => ({
        id: item.id,
        active: item.active,
        code: item.code,
        name: item.name,
        usageCount: item._count.incidents + item._count.quickObservations,
      }))
    : [];

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <BreadcrumbTitle title="Departamentos" />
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
        <h1 className="text-2xl font-semibold tracking-tight">Departamentos</h1>
        <p className="text-sm text-muted-foreground">
          Gestión de los departamentos asociados a incidentes y observaciones rápidas.
        </p>
      </div>

      <CatalogDataTable<DepartmentForm>
        canCreate={canCreate}
        canDelete={canDelete}
        canUpdate={canUpdate}
        createAction={createDepartment}
        canDeactivate={canDeactivate}
        canReactivate={canReactivate}
        deactivateAction={deactivateDepartment}
        deleteAction={deleteDepartment}
        reactivateAction={reactivateDepartment}
        entityLabel={{
          singular: "departamento",
          article: "el",
          newButton: "Nuevo departamento",
          usageSingular: "registro",
          usagePlural: "registros",
        }}
        fields={[
          {
            name: "code",
            label: "Código",
            placeholder: "Ej: PROD, MANT, HSE",
            required: true,
            maxLength: 50,
            monospace: true,
            uppercase: true,
          },
          {
            name: "name",
            label: "Nombre",
            placeholder: "Ej: Producción",
            required: true,
            maxLength: 255,
          },
        ]}
        initialData={initialData}
        primaryField="name"
        updateAction={updateDepartment}
      />
    </div>
  );
}

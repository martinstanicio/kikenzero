import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden } from "next/navigation";

import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { CatalogDataTable } from "@/components/catalog-data-table";
import { Button } from "@/components/ui/button";
import { hasPermissions } from "@/lib/has-permissions";
import { createOperationProcedure } from "@/modules/operation-procedure/actions/create";
import { deactivateOperationProcedure } from "@/modules/operation-procedure/actions/deactivate";
import { deleteOperationProcedure } from "@/modules/operation-procedure/actions/delete";
import { reactivateOperationProcedure } from "@/modules/operation-procedure/actions/reactivate";
import { getOperationProceduresWithCount } from "@/modules/operation-procedure/actions/read";
import { updateOperationProcedure } from "@/modules/operation-procedure/actions/update";
import type { OperationProcedureForm } from "@/modules/operation-procedure/types";

export const metadata: Metadata = {
  title: "Procedimientos de operación",
  description: "Administración de los procedimientos de operación para incidentes.",
};

export default async function OperationProcedureConfigPage() {
  if (!(await hasPermissions({ "operation-procedure": ["read"] }))) forbidden();

  const [canCreate, canUpdate, canDeactivate, canReactivate, canDelete, response] =
    await Promise.all([
      hasPermissions({ "operation-procedure": ["create"] }),
      hasPermissions({ "operation-procedure": ["update"] }),
      hasPermissions({ "operation-procedure": ["delete"] }),
      hasPermissions({ "operation-procedure": ["deactivate"] }),
      hasPermissions({ "operation-procedure": ["reactivate"] }),
      getOperationProceduresWithCount(),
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
      <BreadcrumbTitle title="Procedimientos de operación" />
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
        <h1 className="text-2xl font-semibold tracking-tight">Procedimientos de operación</h1>
        <p className="text-sm text-muted-foreground">
          Gestión de los procedimientos operativos estándar referenciados en incidentes.
        </p>
      </div>

      <CatalogDataTable<OperationProcedureForm>
        canCreate={canCreate}
        canDelete={canDelete}
        canUpdate={canUpdate}
        createAction={createOperationProcedure}
        canDeactivate={canDeactivate}
        canReactivate={canReactivate}
        deactivateAction={deactivateOperationProcedure}
        deleteAction={deleteOperationProcedure}
        reactivateAction={reactivateOperationProcedure}
        entityLabel={{
          singular: "procedimiento de operación",
          article: "el",
          newButton: "Nuevo procedimiento",
          usageSingular: "incidente",
          usagePlural: "incidentes",
        }}
        fields={[
          {
            name: "name",
            label: "Nombre",
            placeholder: "Ej: Estándar existente, Sin estándar",
            required: true,
            maxLength: 255,
          },
        ]}
        initialData={initialData}
        primaryField="name"
        updateAction={updateOperationProcedure}
      />
    </div>
  );
}

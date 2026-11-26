import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden } from "next/navigation";

import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { CatalogDataTable } from "@/components/catalog-data-table";
import { Button } from "@/components/ui/button";
import { hasPermissions } from "@/lib/has-permissions";
import { createWorkClassification } from "@/modules/work-classification/actions/create";
import { deactivateWorkClassification } from "@/modules/work-classification/actions/deactivate";
import { deleteWorkClassification } from "@/modules/work-classification/actions/delete";
import { reactivateWorkClassification } from "@/modules/work-classification/actions/reactivate";
import { getWorkClassificationsWithCount } from "@/modules/work-classification/actions/read";
import { updateWorkClassification } from "@/modules/work-classification/actions/update";
import type { WorkClassificationForm } from "@/modules/work-classification/types";

export const metadata: Metadata = {
  title: "Clasificaciones de trabajo",
  description: "Administración de las clasificaciones de trabajo para incidentes.",
};

export default async function WorkClassificationConfigPage() {
  if (!(await hasPermissions({ "work-classification": ["read"] }))) forbidden();

  const [canCreate, canUpdate, canDeactivate, canReactivate, canDelete, response] =
    await Promise.all([
      hasPermissions({ "work-classification": ["create"] }),
      hasPermissions({ "work-classification": ["update"] }),
      hasPermissions({ "work-classification": ["delete"] }),
      hasPermissions({ "work-classification": ["deactivate"] }),
      hasPermissions({ "work-classification": ["reactivate"] }),
      getWorkClassificationsWithCount(),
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
      <BreadcrumbTitle title="Clasificaciones de trabajo" />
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
        <h1 className="text-2xl font-semibold tracking-tight">Clasificaciones de trabajo</h1>
        <p className="text-sm text-muted-foreground">
          Gestión de las clasificaciones del trabajo ejecutado durante un incidente.
        </p>
      </div>

      <CatalogDataTable<WorkClassificationForm>
        canCreate={canCreate}
        canDelete={canDelete}
        canUpdate={canUpdate}
        createAction={createWorkClassification}
        canDeactivate={canDeactivate}
        canReactivate={canReactivate}
        deactivateAction={deactivateWorkClassification}
        deleteAction={deleteWorkClassification}
        reactivateAction={reactivateWorkClassification}
        entityLabel={{
          singular: "clasificación de trabajo",
          article: "la",
          newButton: "Nueva clasificación de trabajo",
          usageSingular: "incidente",
          usagePlural: "incidentes",
        }}
        fields={[
          {
            name: "name",
            label: "Nombre",
            placeholder: "Ej: Normal, Anormal",
            required: true,
            maxLength: 255,
          },
        ]}
        initialData={initialData}
        primaryField="name"
        updateAction={updateWorkClassification}
      />
    </div>
  );
}

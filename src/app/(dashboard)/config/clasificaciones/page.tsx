import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden } from "next/navigation";

import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { CatalogDataTable } from "@/components/catalog-data-table";
import { Button } from "@/components/ui/button";
import { hasPermissions } from "@/lib/has-permissions";
import { createClassification } from "@/modules/classification/actions/create";
import { deactivateClassification } from "@/modules/classification/actions/deactivate";
import { deleteClassification } from "@/modules/classification/actions/delete";
import { reactivateClassification } from "@/modules/classification/actions/reactivate";
import { getClassificationsWithCount } from "@/modules/classification/actions/read";
import { updateClassification } from "@/modules/classification/actions/update";
import type { ClassificationForm } from "@/modules/classification/types";

export const metadata: Metadata = {
  title: "Clasificaciones",
  description: "Administración de las clasificaciones de incidentes.",
};

export default async function ClassificationsConfigPage() {
  if (!(await hasPermissions({ classification: ["read"] }))) forbidden();

  const [canCreate, canUpdate, canDeactivate, canReactivate, canDelete, response] =
    await Promise.all([
      hasPermissions({ classification: ["create"] }),
      hasPermissions({ classification: ["update"] }),
      hasPermissions({ classification: ["delete"] }),
      hasPermissions({ classification: ["deactivate"] }),
      hasPermissions({ classification: ["reactivate"] }),
      getClassificationsWithCount(),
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
      <BreadcrumbTitle title="Clasificaciones" />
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
        <h1 className="text-2xl font-semibold tracking-tight">Clasificaciones</h1>
        <p className="text-sm text-muted-foreground">
          Gestión de clasificaciones disponibles para categorizar incidentes.
        </p>
      </div>

      <CatalogDataTable<ClassificationForm>
        canCreate={canCreate}
        canDelete={canDelete}
        canUpdate={canUpdate}
        createAction={createClassification}
        canDeactivate={canDeactivate}
        canReactivate={canReactivate}
        deactivateAction={deactivateClassification}
        deleteAction={deleteClassification}
        reactivateAction={reactivateClassification}
        entityLabel={{
          singular: "clasificación",
          article: "la",
          newButton: "Nueva clasificación",
          usageSingular: "incidente",
          usagePlural: "incidentes",
        }}
        fields={[
          {
            name: "name",
            label: "Nombre",
            placeholder: "Ej: Seguridad, Ergonomía",
            required: true,
            maxLength: 255,
          },
        ]}
        initialData={initialData}
        primaryField="name"
        updateAction={updateClassification}
      />
    </div>
  );
}

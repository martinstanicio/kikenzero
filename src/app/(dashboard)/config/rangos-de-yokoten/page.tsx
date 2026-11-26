import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden } from "next/navigation";

import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { CatalogDataTable } from "@/components/catalog-data-table";
import { Button } from "@/components/ui/button";
import { hasPermissions } from "@/lib/has-permissions";
import { createYokotenRank } from "@/modules/yokoten-rank/actions/create";
import { deactivateYokotenRank } from "@/modules/yokoten-rank/actions/deactivate";
import { deleteYokotenRank } from "@/modules/yokoten-rank/actions/delete";
import { reactivateYokotenRank } from "@/modules/yokoten-rank/actions/reactivate";
import { getYokotenRanksWithCount } from "@/modules/yokoten-rank/actions/read";
import { updateYokotenRank } from "@/modules/yokoten-rank/actions/update";
import type { YokotenRankForm } from "@/modules/yokoten-rank/types";

export const metadata: Metadata = {
  title: "Rangos de Yokoten",
  description: "Administración de los rangos de Yokoten para incidentes.",
};

export default async function YokotenRankConfigPage() {
  if (!(await hasPermissions({ "yokoten-rank": ["read"] }))) forbidden();

  const [canCreate, canUpdate, canDeactivate, canReactivate, canDelete, response] =
    await Promise.all([
      hasPermissions({ "yokoten-rank": ["create"] }),
      hasPermissions({ "yokoten-rank": ["update"] }),
      hasPermissions({ "yokoten-rank": ["delete"] }),
      hasPermissions({ "yokoten-rank": ["deactivate"] }),
      hasPermissions({ "yokoten-rank": ["reactivate"] }),
      getYokotenRanksWithCount(),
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
      <BreadcrumbTitle title="Rangos de Yokoten" />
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
        <h1 className="text-2xl font-semibold tracking-tight">Rangos de Yokoten</h1>
        <p className="text-sm text-muted-foreground">
          Gestión de los rangos de Yokoten asignados para la difusión de aprendizajes.
        </p>
      </div>

      <CatalogDataTable<YokotenRankForm>
        canCreate={canCreate}
        canDelete={canDelete}
        canUpdate={canUpdate}
        createAction={createYokotenRank}
        canDeactivate={canDeactivate}
        canReactivate={canReactivate}
        deactivateAction={deactivateYokotenRank}
        deleteAction={deleteYokotenRank}
        reactivateAction={reactivateYokotenRank}
        entityLabel={{
          singular: "rango de yokoten",
          article: "el",
          newButton: "Nuevo rango de Yokoten",
          usageSingular: "incidente",
          usagePlural: "incidentes",
        }}
        fields={[
          {
            name: "name",
            label: "Nombre",
            placeholder: "Ej: Rango A, Rango B, Rango C",
            required: true,
            maxLength: 255,
          },
        ]}
        initialData={initialData}
        primaryField="name"
        updateAction={updateYokotenRank}
      />
    </div>
  );
}

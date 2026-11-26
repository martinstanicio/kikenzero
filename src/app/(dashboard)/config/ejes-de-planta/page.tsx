import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden } from "next/navigation";

import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { CatalogDataTable } from "@/components/catalog-data-table";
import { Button } from "@/components/ui/button";
import { hasPermissions } from "@/lib/has-permissions";
import { createShopAxis } from "@/modules/shop-axis/actions/create";
import { deactivateShopAxis } from "@/modules/shop-axis/actions/deactivate";
import { deleteShopAxis } from "@/modules/shop-axis/actions/delete";
import { reactivateShopAxis } from "@/modules/shop-axis/actions/reactivate";
import { getShopAxesWithCount } from "@/modules/shop-axis/actions/read";
import { updateShopAxis } from "@/modules/shop-axis/actions/update";
import type { ShopAxisForm } from "@/modules/shop-axis/types";

export const metadata: Metadata = {
  title: "Ejes de planta",
  description: "Administración de los ejes de planta (Shop Axis) para incidentes.",
};

export default async function ShopAxisConfigPage() {
  if (!(await hasPermissions({ "shop-axis": ["read"] }))) forbidden();

  const [canCreate, canUpdate, canDeactivate, canReactivate, canDelete, response] =
    await Promise.all([
      hasPermissions({ "shop-axis": ["create"] }),
      hasPermissions({ "shop-axis": ["update"] }),
      hasPermissions({ "shop-axis": ["delete"] }),
      hasPermissions({ "shop-axis": ["deactivate"] }),
      hasPermissions({ "shop-axis": ["reactivate"] }),
      getShopAxesWithCount(),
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
      <BreadcrumbTitle title="Ejes de planta" />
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
        <h1 className="text-2xl font-semibold tracking-tight">Ejes de planta</h1>
        <p className="text-sm text-muted-foreground">
          Gestión de los ejes de planta (Shop Axis) asignados a incidentes.
        </p>
      </div>

      <CatalogDataTable<ShopAxisForm>
        canCreate={canCreate}
        canDelete={canDelete}
        canUpdate={canUpdate}
        createAction={createShopAxis}
        canDeactivate={canDeactivate}
        canReactivate={canReactivate}
        deactivateAction={deactivateShopAxis}
        deleteAction={deleteShopAxis}
        reactivateAction={reactivateShopAxis}
        entityLabel={{
          singular: "eje de planta",
          article: "el",
          newButton: "Nuevo eje de planta",
          usageSingular: "incidente",
          usagePlural: "incidentes",
        }}
        fields={[
          {
            name: "name",
            label: "Nombre",
            placeholder: "Ej: Estampado, Soldadura, Pintura",
            required: true,
            maxLength: 255,
          },
        ]}
        initialData={initialData}
        primaryField="name"
        updateAction={updateShopAxis}
      />
    </div>
  );
}

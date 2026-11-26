import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden } from "next/navigation";

import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { CatalogDataTable } from "@/components/catalog-data-table";
import { Button } from "@/components/ui/button";
import { hasPermissions } from "@/lib/has-permissions";
import { createPotentialHarm } from "@/modules/potential-harm/actions/create";
import { deactivatePotentialHarm } from "@/modules/potential-harm/actions/deactivate";
import { deletePotentialHarm } from "@/modules/potential-harm/actions/delete";
import { reactivatePotentialHarm } from "@/modules/potential-harm/actions/reactivate";
import { getPotentialHarmsWithCount } from "@/modules/potential-harm/actions/read";
import { updatePotentialHarm } from "@/modules/potential-harm/actions/update";
import type { PotentialHarmForm } from "@/modules/potential-harm/types";

export const metadata: Metadata = {
  title: "Daños potenciales",
  description: "Administración de los daños potenciales para observaciones y riesgos.",
};

export default async function PotentialHarmConfigPage() {
  if (!(await hasPermissions({ "potential-harm": ["read"] }))) forbidden();

  const [canCreate, canUpdate, canDeactivate, canReactivate, canDelete, response] =
    await Promise.all([
      hasPermissions({ "potential-harm": ["create"] }),
      hasPermissions({ "potential-harm": ["update"] }),
      hasPermissions({ "potential-harm": ["delete"] }),
      hasPermissions({ "potential-harm": ["deactivate"] }),
      hasPermissions({ "potential-harm": ["reactivate"] }),
      getPotentialHarmsWithCount(),
    ]);

  const initialData = response.success
    ? response.data.map((item) => ({
        id: item.id,
        active: item.active,
        description: item.description,
        usageCount: item._count.quickObservations + item._count.risks,
      }))
    : [];

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <BreadcrumbTitle title="Daños potenciales" />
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
        <h1 className="text-2xl font-semibold tracking-tight">Daños potenciales</h1>
        <p className="text-sm text-muted-foreground">
          Gestión de los daños potenciales utilizados en observaciones rápidas y evaluación de
          riesgos.
        </p>
      </div>

      <CatalogDataTable<PotentialHarmForm>
        canCreate={canCreate}
        canDelete={canDelete}
        canUpdate={canUpdate}
        createAction={createPotentialHarm}
        canDeactivate={canDeactivate}
        canReactivate={canReactivate}
        deactivateAction={deactivatePotentialHarm}
        deleteAction={deletePotentialHarm}
        reactivateAction={reactivatePotentialHarm}
        entityLabel={{
          singular: "daño potencial",
          article: "el",
          newButton: "Nuevo daño potencial",
          usageSingular: "registro",
          usagePlural: "registros",
        }}
        fields={[
          {
            name: "description",
            label: "Descripción",
            placeholder: "Ej: Atrapamiento, Caída a distinto nivel",
            required: true,
            maxLength: 255,
          },
        ]}
        initialData={initialData}
        primaryField="description"
        updateAction={updatePotentialHarm}
      />
    </div>
  );
}

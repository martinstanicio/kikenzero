import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden } from "next/navigation";

import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { CatalogDataTable } from "@/components/catalog-data-table";
import { Button } from "@/components/ui/button";
import { hasPermissions } from "@/lib/has-permissions";
import { createInjuryConsequence } from "@/modules/injury-consequence/actions/create";
import { deactivateInjuryConsequence } from "@/modules/injury-consequence/actions/deactivate";
import { deleteInjuryConsequence } from "@/modules/injury-consequence/actions/delete";
import { reactivateInjuryConsequence } from "@/modules/injury-consequence/actions/reactivate";
import { getInjuryConsequencesWithCount } from "@/modules/injury-consequence/actions/read";
import { updateInjuryConsequence } from "@/modules/injury-consequence/actions/update";
import type { InjuryConsequenceForm } from "@/modules/injury-consequence/types";

export const metadata: Metadata = {
  title: "Consecuencias de lesión",
  description: "Administración de las consecuencias de lesión para evaluación de riesgos.",
};

export default async function InjuryConsequenceConfigPage() {
  if (!(await hasPermissions({ "injury-consequence": ["read"] }))) forbidden();

  const [canCreate, canUpdate, canDeactivate, canReactivate, canDelete, response] =
    await Promise.all([
      hasPermissions({ "injury-consequence": ["create"] }),
      hasPermissions({ "injury-consequence": ["update"] }),
      hasPermissions({ "injury-consequence": ["delete"] }),
      hasPermissions({ "injury-consequence": ["deactivate"] }),
      hasPermissions({ "injury-consequence": ["reactivate"] }),
      getInjuryConsequencesWithCount(),
    ]);

  const initialData = response.success
    ? response.data.map((item) => ({
        id: item.id,
        active: item.active,
        description: item.description,
        usageCount: item._count.risks,
      }))
    : [];

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <BreadcrumbTitle title="Consecuencias de lesión" />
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
        <h1 className="text-2xl font-semibold tracking-tight">Consecuencias de lesión</h1>
        <p className="text-sm text-muted-foreground">
          Gestión de las consecuencias de lesión asociadas a la evaluación de riesgos.
        </p>
      </div>

      <CatalogDataTable<InjuryConsequenceForm>
        canCreate={canCreate}
        canDelete={canDelete}
        canUpdate={canUpdate}
        createAction={createInjuryConsequence}
        canDeactivate={canDeactivate}
        canReactivate={canReactivate}
        deactivateAction={deactivateInjuryConsequence}
        deleteAction={deleteInjuryConsequence}
        reactivateAction={reactivateInjuryConsequence}
        entityLabel={{
          singular: "consecuencia de lesión",
          article: "la",
          newButton: "Nueva consecuencia de lesión",
          usageSingular: "riesgo",
          usagePlural: "riesgos",
        }}
        fields={[
          {
            name: "description",
            label: "Descripción",
            placeholder: "Ej: Fractura, Quemadura, Corte",
            required: true,
            maxLength: 255,
          },
        ]}
        initialData={initialData}
        primaryField="description"
        updateAction={updateInjuryConsequence}
      />
    </div>
  );
}

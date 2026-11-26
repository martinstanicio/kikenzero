import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden } from "next/navigation";

import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { CatalogDataTable } from "@/components/catalog-data-table";
import { Button } from "@/components/ui/button";
import { hasPermissions } from "@/lib/has-permissions";
import { createCorporateSafetyProgram } from "@/modules/corporate-safety-program/actions/create";
import { deactivateCorporateSafetyProgram } from "@/modules/corporate-safety-program/actions/deactivate";
import { deleteCorporateSafetyProgram } from "@/modules/corporate-safety-program/actions/delete";
import { reactivateCorporateSafetyProgram } from "@/modules/corporate-safety-program/actions/reactivate";
import { getCorporateSafetyProgramsWithCount } from "@/modules/corporate-safety-program/actions/read";
import { updateCorporateSafetyProgram } from "@/modules/corporate-safety-program/actions/update";
import type { CorporateSafetyProgramForm } from "@/modules/corporate-safety-program/types";

export const metadata: Metadata = {
  title: "Programas corporativos de seguridad",
  description: "Administración de los programas corporativos de seguridad.",
};

export default async function CorporateSafetyProgramConfigPage() {
  if (!(await hasPermissions({ "corporate-safety-program": ["read"] }))) forbidden();

  const [canCreate, canUpdate, canDeactivate, canReactivate, canDelete, response] =
    await Promise.all([
      hasPermissions({ "corporate-safety-program": ["create"] }),
      hasPermissions({ "corporate-safety-program": ["update"] }),
      hasPermissions({ "corporate-safety-program": ["delete"] }),
      hasPermissions({ "corporate-safety-program": ["deactivate"] }),
      hasPermissions({ "corporate-safety-program": ["reactivate"] }),
      getCorporateSafetyProgramsWithCount(),
    ]);

  const initialData = response.success
    ? response.data.map((item) => ({
        id: item.id,
        active: item.active,
        code: item.code,
        name: item.name,
        usageCount: item._count.hazards,
      }))
    : [];

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <BreadcrumbTitle title="Programas corporativos de seguridad" />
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
        <h1 className="text-2xl font-semibold tracking-tight">
          Programas corporativos de seguridad
        </h1>
        <p className="text-sm text-muted-foreground">
          Gestión de los programas corporativos de seguridad vinculados a peligros.
        </p>
      </div>

      <CatalogDataTable<CorporateSafetyProgramForm>
        canCreate={canCreate}
        canDelete={canDelete}
        canUpdate={canUpdate}
        createAction={createCorporateSafetyProgram}
        canDeactivate={canDeactivate}
        canReactivate={canReactivate}
        deactivateAction={deactivateCorporateSafetyProgram}
        deleteAction={deleteCorporateSafetyProgram}
        reactivateAction={reactivateCorporateSafetyProgram}
        entityLabel={{
          singular: "programa corporativo de seguridad",
          article: "el",
          newButton: "Nuevo programa",
          usageSingular: "peligro",
          usagePlural: "peligros",
        }}
        fields={[
          {
            name: "code",
            label: "Código",
            placeholder: "Ej: 101",
            required: true,
            monospace: true,
            inputType: "number",
          },
          {
            name: "name",
            label: "Nombre",
            placeholder: "Ej: Bloqueo y etiquetado (LOTO)",
            required: true,
            maxLength: 255,
          },
        ]}
        initialData={initialData}
        primaryField="name"
        updateAction={updateCorporateSafetyProgram}
      />
    </div>
  );
}

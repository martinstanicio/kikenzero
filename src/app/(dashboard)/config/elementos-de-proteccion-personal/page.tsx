import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden } from "next/navigation";

import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { CatalogDataTable } from "@/components/catalog-data-table";
import { Button } from "@/components/ui/button";
import { hasPermissions } from "@/lib/has-permissions";
import { createPersonalProtectiveEquipment } from "@/modules/personal-protective-equipment/actions/create";
import { deactivatePersonalProtectiveEquipment } from "@/modules/personal-protective-equipment/actions/deactivate";
import { deletePersonalProtectiveEquipment } from "@/modules/personal-protective-equipment/actions/delete";
import { reactivatePersonalProtectiveEquipment } from "@/modules/personal-protective-equipment/actions/reactivate";
import { getPersonalProtectiveEquipmentsWithCount } from "@/modules/personal-protective-equipment/actions/read";
import { updatePersonalProtectiveEquipment } from "@/modules/personal-protective-equipment/actions/update";
import type { PersonalProtectiveEquipmentForm } from "@/modules/personal-protective-equipment/types";

export const metadata: Metadata = {
  title: "Elementos de protección personal",
  description: "Administración de los elementos de protección personal (EPP).",
};

export default async function PersonalProtectiveEquipmentConfigPage() {
  if (!(await hasPermissions({ "personal-protective-equipment": ["read"] }))) forbidden();

  const [canCreate, canUpdate, canDeactivate, canReactivate, canDelete, response] =
    await Promise.all([
      hasPermissions({ "personal-protective-equipment": ["create"] }),
      hasPermissions({ "personal-protective-equipment": ["update"] }),
      hasPermissions({ "personal-protective-equipment": ["delete"] }),
      hasPermissions({ "personal-protective-equipment": ["deactivate"] }),
      hasPermissions({ "personal-protective-equipment": ["reactivate"] }),
      getPersonalProtectiveEquipmentsWithCount(),
    ]);

  const initialData = response.success
    ? response.data.map((item) => ({
        id: item.id,
        active: item.active,
        name: item.name,
        usageCount: item._count.risks,
      }))
    : [];

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <BreadcrumbTitle title="Elementos de protección personal" />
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
        <h1 className="text-2xl font-semibold tracking-tight">Elementos de protección personal</h1>
        <p className="text-sm text-muted-foreground">
          Gestión de los elementos de protección personal (EPP) requeridos ante riesgos.
        </p>
      </div>

      <CatalogDataTable<PersonalProtectiveEquipmentForm>
        canCreate={canCreate}
        canDelete={canDelete}
        canUpdate={canUpdate}
        createAction={createPersonalProtectiveEquipment}
        canDeactivate={canDeactivate}
        canReactivate={canReactivate}
        deactivateAction={deactivatePersonalProtectiveEquipment}
        deleteAction={deletePersonalProtectiveEquipment}
        reactivateAction={reactivatePersonalProtectiveEquipment}
        entityLabel={{
          singular: "elemento de protección personal",
          article: "el",
          newButton: "Nuevo EPP",
          usageSingular: "riesgo",
          usagePlural: "riesgos",
        }}
        fields={[
          {
            name: "name",
            label: "Nombre",
            placeholder: "Ej: Casco de seguridad, Guantes anticorte",
            required: true,
            maxLength: 255,
          },
        ]}
        initialData={initialData}
        primaryField="name"
        updateAction={updatePersonalProtectiveEquipment}
      />
    </div>
  );
}

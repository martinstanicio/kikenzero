import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden } from "next/navigation";

import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { CatalogDataTable } from "@/components/catalog-data-table";
import { Button } from "@/components/ui/button";
import { hasPermissions } from "@/lib/has-permissions";
import { createExternalPerson } from "@/modules/external-person/actions/create";
import { deleteExternalPerson } from "@/modules/external-person/actions/delete";
import { getExternalPeopleWithCount } from "@/modules/external-person/actions/read";
import { updateExternalPerson } from "@/modules/external-person/actions/update";
import type { ExternalPersonForm } from "@/modules/external-person/types";

export const metadata: Metadata = {
  title: "Personas externas",
  description: "Administración del catálogo de personas externas.",
};

export default async function ExternalPeopleConfigPage() {
  if (!(await hasPermissions({ "external-person": ["read"] }))) forbidden();

  const [canCreate, canUpdate, canDelete, response] = await Promise.all([
    hasPermissions({ "external-person": ["create"] }),
    hasPermissions({ "external-person": ["update"] }),
    hasPermissions({ "external-person": ["delete"] }),
    getExternalPeopleWithCount(),
  ]);

  const initialData = response.success
    ? response.data.map((item) => ({
        id: item.id,
        name: item.name,
        phone: item.phone,
        email: item.email,
        notes: item.notes,
        usageCount: item._count.involvedIncidents + item._count.witnessIncidents,
      }))
    : [];

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <BreadcrumbTitle title="Personas externas" />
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
        <h1 className="text-2xl font-semibold tracking-tight">Personas externas</h1>
        <p className="text-sm text-muted-foreground">
          Gestión de personas externas a la planta involucradas o testigos en incidentes.
        </p>
      </div>

      <CatalogDataTable<ExternalPersonForm>
        canCreate={canCreate}
        canDelete={canDelete}
        canUpdate={canUpdate}
        createAction={createExternalPerson}
        deleteAction={deleteExternalPerson}
        entityLabel={{
          singular: "persona externa",
          article: "la",
          newButton: "Nueva persona externa",
          usageSingular: "incidente",
          usagePlural: "incidentes",
        }}
        fields={[
          {
            name: "name",
            label: "Nombre",
            placeholder: "Ej: Juan Pérez",
            required: true,
            maxLength: 255,
          },
          {
            name: "phone",
            label: "Teléfono",
            placeholder: "Ej: +54 11 1234-5678",
            maxLength: 50,
            inputType: "tel",
          },
          {
            name: "email",
            label: "Correo electrónico",
            placeholder: "Ej: juan.perez@empresa.com",
            maxLength: 255,
            inputType: "email",
          },
          {
            name: "notes",
            label: "Observaciones",
            placeholder: "Empresa, rol o comentarios adicionales",
            multiline: true,
          },
        ]}
        initialData={initialData}
        primaryField="name"
        updateAction={updateExternalPerson}
      />
    </div>
  );
}

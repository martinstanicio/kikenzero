import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden } from "next/navigation";

import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { SeverityDataTable } from "@/components/severity/severity-data-table";
import { Button } from "@/components/ui/button";
import { hasPermissions } from "@/lib/has-permissions";
import { getSeveritiesWithCount } from "@/modules/severity/actions/read";

export const metadata: Metadata = {
  title: "Severidades",
  description: "Administración de los niveles de severidad de incidentes.",
};

export default async function SeverityConfigPage() {
  if (!(await hasPermissions({ severity: ["read"] }))) forbidden();

  const [canCreate, canUpdate, canDeactivate, canReactivate, canDelete, severitiesRes] =
    await Promise.all([
      hasPermissions({ severity: ["create"] }),
      hasPermissions({ severity: ["update"] }),
      hasPermissions({ severity: ["deactivate"] }),
      hasPermissions({ severity: ["reactivate"] }),
      hasPermissions({ severity: ["delete"] }),
      getSeveritiesWithCount(),
    ]);

  const severities = severitiesRes.success ? severitiesRes.data : [];

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <BreadcrumbTitle title="Severidades" />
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

      <div className="flex items-center gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Severidades</h1>
          <p className="text-sm text-muted-foreground">
            Gestión de niveles de severidad y criticidad asignados a incidentes.
          </p>
        </div>
      </div>

      <SeverityDataTable
        canCreate={canCreate}
        canDeactivate={canDeactivate}
        canDelete={canDelete}
        canReactivate={canReactivate}
        canUpdate={canUpdate}
        initialData={severities}
      />
    </div>
  );
}

import type { Metadata } from "next";
import { forbidden } from "next/navigation";

import { QuickObservationList } from "@/components/quick-observation/quick-observation-list";
import { hasPermissions } from "@/lib/has-permissions";

export const metadata: Metadata = {
  title: "Observaciones rápidas | Kikenzero",
  description: "Listado de observaciones rápidas de seguridad reportadas en la planta.",
};

export default async function QuickObservationsPage() {
  if (!(await hasPermissions({ "quick-observation": ["read"] }))) forbidden();

  const canCreate = await hasPermissions({ "quick-observation": ["create"] });
  const canReview = await hasPermissions({ "quick-observation": ["update"] });

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Observaciones rápidas</h1>
        <p className="text-sm text-muted-foreground">
          Listado de observaciones rápidas de seguridad reportadas en la planta.
        </p>
      </div>

      <QuickObservationList canCreate={canCreate} canReview={canReview} />
    </div>
  );
}

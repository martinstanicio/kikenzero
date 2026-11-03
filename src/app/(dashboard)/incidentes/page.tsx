import type { Metadata } from "next";

import { IncidentList } from "@/components/incident-list";

export const metadata: Metadata = {
  title: "Incidentes | Kikenzero",
  description: "Listado de incidentes reportados en la planta.",
};

export default function IncidentesPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Incidentes</h1>
        <p className="text-sm text-muted-foreground">
          Listado de incidentes reportados en la planta.
        </p>
      </div>

      <IncidentList />
    </div>
  );
}

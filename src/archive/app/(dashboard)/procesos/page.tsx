import type { Metadata } from "next";

import { ProcessList } from "@/components/process/process-list";
import { getProcesses } from "@/modules/process/actions/read";

export const metadata: Metadata = {
  title: "Procesos | Kikenzero",
  description: "Catálogo y gestión de procesos para la evaluación de riesgos.",
};

export default async function ProcessesPage() {
  const result = await getProcesses();
  const processes = result.success && Array.isArray(result.data) ? result.data : [];

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Procesos</h1>
        <p className="text-sm text-muted-foreground">
          Catálogo general de procesos de la organización.
        </p>
      </div>

      <ProcessList initialData={processes} />
    </div>
  );
}

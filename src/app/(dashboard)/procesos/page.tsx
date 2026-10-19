import type { Metadata } from "next";
import { getProcesses } from "@/actions/process";
import { ProcessList } from "@/components/process/process-list";

export const metadata: Metadata = {
  title: "Procesos | Kikenzero",
  description: "Catálogo y gestión de procesos para la evaluación de riesgos.",
};

export default async function ProcessesPage() {
  const result = await getProcesses();
  const processes =
    result.success && Array.isArray(result.data) ? result.data : [];

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div>
        <h1 className="font-semibold text-2xl tracking-tight">Procesos</h1>
        <p className="text-muted-foreground text-sm">
          Catálogo general de procesos de la organización.
        </p>
      </div>

      <ProcessList initialData={processes} />
    </div>
  );
}

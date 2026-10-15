import { getInjuryConsequences } from "@/actions/injury-consequence";
import { DataTable } from "@/components/injury-consequence/data-table";

export default async function InjuryConsequencePage() {
  const result = await getInjuryConsequences();
  const data = result.success && Array.isArray(result.data) ? result.data : [];

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div>
        <h1 className="font-semibold text-2xl tracking-tight">
          Consecuencias / Lesiones
        </h1>
        <p className="text-muted-foreground text-sm">
          Administración de consecuencias y lesiones para la matriz de riesgos.
        </p>
      </div>

      <DataTable initialData={data} />
    </div>
  );
}

import { DataTable } from "@/components/injury-consequence/data-table";
import { getInjuryConsequences } from "@/modules/injury-consequence/actions/read";

export default async function InjuryConsequencePage() {
  const result = await getInjuryConsequences();
  const data = result.success && Array.isArray(result.data) ? result.data : [];

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Consecuencias / Lesiones</h1>
        <p className="text-sm text-muted-foreground">
          Administración de consecuencias y lesiones para la matriz de riesgos.
        </p>
      </div>

      <DataTable initialData={data} />
    </div>
  );
}

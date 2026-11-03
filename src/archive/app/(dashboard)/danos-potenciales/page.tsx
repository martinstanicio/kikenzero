import { DataTable } from "@/components/potential-harm/data-table";
import { getPotentialHarms } from "@/modules/potential-harm/actions/read";

export default async function PotentialHarmPage() {
  const result = await getPotentialHarms();
  const data = result.success && Array.isArray(result.data) ? result.data : [];

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Daños potenciales</h1>
        <p className="text-sm text-muted-foreground">
          Administración de daños potenciales para la evaluación de riesgos.
        </p>
      </div>

      <DataTable initialData={data} />
    </div>
  );
}

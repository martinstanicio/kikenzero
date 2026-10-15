import { getPotentialHarms } from "@/actions/potential-harm";
import { DataTable } from "@/components/potential-harm/data-table";

export default async function PotentialHarmPage() {
  const result = await getPotentialHarms();
  const data = result.success && Array.isArray(result.data) ? result.data : [];

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div>
        <h1 className="font-semibold text-2xl tracking-tight">
          Daños potenciales
        </h1>
        <p className="text-muted-foreground text-sm">
          Administración de daños potenciales para la evaluación de riesgos.
        </p>
      </div>

      <DataTable initialData={data} />
    </div>
  );
}

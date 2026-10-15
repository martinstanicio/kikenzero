import { getCorporateSafetyPrograms } from "@/actions/corporate-safety-program";
import { DataTable } from "@/components/corporate-safety-program/data-table";

export default async function CorporateSafetyProgramPage() {
  const result = await getCorporateSafetyPrograms();
  const data = result.success && Array.isArray(result.data) ? result.data : [];

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div>
        <h1 className="font-semibold text-2xl tracking-tight">
          Programas Corporativos de Seguridad
        </h1>
        <p className="text-muted-foreground text-sm">
          Administración de programas corporativos de seguridad.
        </p>
      </div>

      <DataTable initialData={data} />
    </div>
  );
}

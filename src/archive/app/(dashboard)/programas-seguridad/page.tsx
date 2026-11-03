import { DataTable } from "@/components/corporate-safety-program/data-table";
import { getCorporateSafetyPrograms } from "@/modules/corporate-safety-program/actions/read";

export default async function CorporateSafetyProgramPage() {
  const result = await getCorporateSafetyPrograms();
  const data = result.success && Array.isArray(result.data) ? result.data : [];

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Programas Corporativos de Seguridad
        </h1>
        <p className="text-sm text-muted-foreground">
          Administración de programas corporativos de seguridad.
        </p>
      </div>

      <DataTable initialData={data} />
    </div>
  );
}

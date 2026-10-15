import { getPersonalProtectiveEquipments } from "@/actions/personal-protective-equipment";
import { DataTable } from "@/components/personal-protective-equipment/data-table";

export default async function PersonalProtectiveEquipmentPage() {
  const result = await getPersonalProtectiveEquipments();
  const data = result.success && Array.isArray(result.data) ? result.data : [];

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div>
        <h1 className="font-semibold text-2xl tracking-tight">
          Elementos de protección personal
        </h1>
        <p className="text-muted-foreground text-sm">
          Administración de elementos de protección personal (EPP).
        </p>
      </div>

      <DataTable initialData={data} />
    </div>
  );
}

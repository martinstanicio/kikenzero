import { DataTable } from "@/components/personal-protective-equipment/data-table";
import { getPersonalProtectiveEquipments } from "@/modules/personal-protective-equipment/actions/read";

export default async function PersonalProtectiveEquipmentPage() {
  const result = await getPersonalProtectiveEquipments();
  const data = result.success && Array.isArray(result.data) ? result.data : [];

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Elementos de protección personal</h1>
        <p className="text-sm text-muted-foreground">
          Administración de elementos de protección personal (EPP).
        </p>
      </div>

      <DataTable initialData={data} />
    </div>
  );
}

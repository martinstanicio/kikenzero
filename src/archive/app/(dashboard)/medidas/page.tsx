import { MeasureList } from "@/components/measure/measure-list";
import { getMeasures } from "@/modules/measure/actions/read";

export const metadata = {
  title: "Medidas | Kikenzero",
  description: "Catálogo y gestión de medidas de mitigación y control de riesgos.",
};

export default async function MeasuresPage() {
  const result = await getMeasures();
  const measures = result.success && Array.isArray(result.data) ? result.data : [];

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Medidas</h1>
        <p className="text-sm text-muted-foreground">
          Catálogo y seguimiento de medidas para la mitigación de peligros.
        </p>
      </div>

      <MeasureList initialData={measures} />
    </div>
  );
}

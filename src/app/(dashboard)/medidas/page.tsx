import { getMeasures } from "@/actions/measure";
import { MeasureList } from "@/components/measure/measure-list";

export const metadata = {
  title: "Medidas | Kikenzero",
  description:
    "Catálogo y gestión de medidas de mitigación y control de riesgos.",
};

export default async function MeasuresPage() {
  const result = await getMeasures();
  const measures =
    result.success && Array.isArray(result.data) ? result.data : [];

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div>
        <h1 className="font-semibold text-2xl tracking-tight">Medidas</h1>
        <p className="text-muted-foreground text-sm">
          Catálogo y seguimiento de medidas para la mitigación de peligros.
        </p>
      </div>

      <MeasureList initialData={measures} />
    </div>
  );
}

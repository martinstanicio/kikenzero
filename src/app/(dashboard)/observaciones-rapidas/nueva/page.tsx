import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";

import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { QuickObservationForm } from "@/components/quick-observation/quick-observation-form";
import { Button } from "@/components/ui/button";
import { getQuickObservationFormData } from "@/modules/quick-observation/actions/read";

export const metadata: Metadata = {
  title: "Nueva observación rápida",
  description: "Registrar un nuevo reporte de observación rápida de seguridad.",
};

export default async function NewQuickObservationPage() {
  const response = await getQuickObservationFormData();

  if (!response.success) throw new Error(response.data.message);

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <BreadcrumbTitle title="Nueva observación rápida" />
      <div className="flex items-center justify-between gap-4">
        <Button
          nativeButton={false}
          render={<Link href="/observaciones-rapidas" />}
          size="sm"
          variant="outline"
        >
          <IconArrowLeft />
          <span>Volver a observaciones</span>
        </Button>
      </div>

      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Nueva observación rápida</h1>
        <p className="text-sm text-muted-foreground">
          Complete el formulario para registrar un nuevo reporte de observación rápida en la planta.
        </p>
      </div>

      <QuickObservationForm data={response.data} />
    </div>
  );
}

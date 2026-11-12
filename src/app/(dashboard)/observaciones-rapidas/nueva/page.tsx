import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { QuickObservationForm } from "@/components/quick-observation-form";
import { Button } from "@/components/ui/button";
import { hasPermissions } from "@/lib/has-permissions";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Nueva Observación Rápida | Kikenzero",
  description: "Registrar un nuevo reporte de observación rápida de seguridad.",
};

export default async function NewQuickObservationPage() {
  if (!(await hasPermissions({ "quick-observation": ["create"] }))) forbidden();

  const user = await getCurrentUser();

  const [departments, potentialHarms] = await Promise.all([
    prisma.department.findMany({
      select: { id: true, name: true, code: true },
      orderBy: { name: "asc" },
    }),
    prisma.potentialHarm.findMany({
      select: { id: true, description: true },
      orderBy: { description: "asc" },
    }),
  ]);

  const data = {
    departments,
    potentialHarms,
  };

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

      <QuickObservationForm currentUserId={Number(user.id)} data={data} />
    </div>
  );
}

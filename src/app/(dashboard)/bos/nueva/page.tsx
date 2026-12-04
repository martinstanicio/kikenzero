import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden } from "next/navigation";

import { BosTemplateForm } from "@/components/bos/bos-template-form";
import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { Button } from "@/components/ui/button";
import { hasPermissions } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "Nueva plantilla BOS",
  description: "Crear una nueva plantilla de observación conductual BOS.",
};

export default async function NewBosTemplatePage() {
  if (!(await hasPermissions({ "bos-template": ["create"] }))) forbidden();

  return (
    <>
      <BreadcrumbTitle title="Nueva plantilla" />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Button
          className="w-full sm:w-auto"
          nativeButton={false}
          render={<Link href="/bos" />}
          size="sm"
          variant="outline"
        >
          <IconArrowLeft />
          <span>Volver a BOS</span>
        </Button>
      </div>

      <BosTemplateForm />
    </>
  );
}

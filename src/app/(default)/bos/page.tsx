import type { Metadata } from "next";
import { forbidden } from "next/navigation";

import { BosTemplateList } from "@/components/bos/bos-template-list";
import { hasPermissions } from "@/lib/permissions";
import { getBosTemplates } from "@/modules/bos-template/actions/read";

export const metadata: Metadata = {
  title: "BOS",
  description: "Listado de plantillas de observación conductual BOS.",
};

export default async function BosPage() {
  if (!(await hasPermissions({ "bos-template": ["read"] }))) forbidden();

  const [canCreate, canManage, templatesRes] = await Promise.all([
    hasPermissions({ "bos-template": ["create"] }),
    hasPermissions({ "bos-template": ["update"] }),
    getBosTemplates(),
  ]);

  const templates = templatesRes.success ? templatesRes.data : [];

  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Formularios BOS</h1>
        <p className="text-sm text-muted-foreground">
          Plantillas de observación conductual disponibles en la planta.
        </p>
      </div>

      <BosTemplateList canCreate={canCreate} canManage={canManage} templates={templates} />
    </>
  );
}

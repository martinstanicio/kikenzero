import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden, notFound } from "next/navigation";

import { BosTemplateForm } from "@/components/bos/bos-template-form";
import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { Button } from "@/components/ui/button";
import { hasPermissions } from "@/lib/permissions";
import { getBosTemplate } from "@/modules/bos-template/actions/read";
import { formatBosTemplateCode } from "@/modules/bos-template/util";

export async function generateMetadata({
  params,
}: PageProps<"/bos/[id]/editar">): Promise<Metadata> {
  if (!(await hasPermissions({ "bos-template": ["update"] }))) forbidden();

  const { id } = await params;
  const templateId = Number(id);

  if (!Number.isSafeInteger(templateId) || templateId <= 0) notFound();

  const code = formatBosTemplateCode(templateId);

  return {
    title: `Modificar ${code}`,
    description: `Modificar la plantilla BOS ${code}`,
  };
}

export default async function EditBosTemplatePage({ params }: PageProps<"/bos/[id]/editar">) {
  if (!(await hasPermissions({ "bos-template": ["update"] }))) forbidden();

  const { id } = await params;
  const templateId = Number(id);

  if (!Number.isSafeInteger(templateId) || templateId <= 0) notFound();

  const response = await getBosTemplate(templateId);

  if (!response.success) throw new Error(response.data.message);

  const template = response.data;

  if (!template.active) notFound();

  return (
    <>
      <BreadcrumbTitle title={`Modificar ${formatBosTemplateCode(template.id)}`} />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Button
          className="w-full sm:w-auto"
          nativeButton={false}
          render={<Link href={`/bos/${template.id}`} />}
          size="sm"
          variant="outline"
        >
          <IconArrowLeft />
          <span>Volver a plantilla</span>
        </Button>
      </div>

      <BosTemplateForm template={template} />
    </>
  );
}

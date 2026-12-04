import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden, notFound } from "next/navigation";

import { BosTemplateForm } from "@/components/bos/bos-template-form";
import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { Button } from "@/components/ui/button";
import { hasPermissions } from "@/lib/permissions";
import { getBosTemplate } from "@/modules/bos-template/actions/read";

export async function generateMetadata({
  params,
}: PageProps<"/bos/[code]/editar">): Promise<Metadata> {
  if (!(await hasPermissions({ "bos-template": ["update"] }))) forbidden();

  const { code } = await params;

  return {
    title: `Modificar ${code}`,
    description: `Modificar la plantilla BOS ${code}`,
  };
}

export default async function EditBosTemplatePage({ params }: PageProps<"/bos/[code]/editar">) {
  if (!(await hasPermissions({ "bos-template": ["update"] }))) forbidden();

  const { code } = await params;
  const response = await getBosTemplate(code);

  if (!response.success) throw new Error(response.data.message);

  const template = response.data;

  if (!template.active) notFound();

  return (
    <>
      <BreadcrumbTitle title={`Modificar ${template.code}`} />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Button
          className="w-full sm:w-auto"
          nativeButton={false}
          render={<Link href={`/bos/${template.code}`} />}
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

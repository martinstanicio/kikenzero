import { IconArrowLeft, IconUsersGroup } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden, notFound } from "next/navigation";

import { BosEvaluationForm } from "@/components/bos/bos-evaluation-form";
import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { IconStack } from "@/components/reui/icon-stack";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { hasPermissions } from "@/lib/permissions";
import { getBosEvaluationFormData } from "@/modules/bos-evaluation/actions/read";
import { getBosTemplate } from "@/modules/bos-template/actions/read";
import { formatBosTemplateCode } from "@/modules/bos-template/util";

export async function generateMetadata({
  params,
}: PageProps<"/bos/[id]/responder">): Promise<Metadata> {
  if (!(await hasPermissions({ "bos-evaluation": ["create"], "bos-template": ["read"] }))) {
    forbidden();
  }

  const { id } = await params;
  const templateId = Number(id);

  if (!Number.isSafeInteger(templateId) || templateId <= 0) notFound();

  const code = formatBosTemplateCode(templateId);

  return {
    title: `Responder ${code}`,
    description: `Completar evaluación BOS para la plantilla ${code}`,
  };
}

export default async function RespondBosTemplatePage({ params }: PageProps<"/bos/[id]/responder">) {
  if (!(await hasPermissions({ "bos-evaluation": ["create"], "bos-template": ["read"] }))) {
    forbidden();
  }

  const { id } = await params;
  const templateId = Number(id);

  if (!Number.isSafeInteger(templateId) || templateId <= 0) notFound();

  const [templateRes, formDataRes] = await Promise.all([
    getBosTemplate(templateId),
    getBosEvaluationFormData(),
  ]);

  if (!templateRes.success) throw new Error(templateRes.data.message);
  if (!formDataRes.success) throw new Error(formDataRes.data.message);

  const template = templateRes.data;

  if (!template.active) notFound();

  const { departments, employees } = formDataRes.data;

  return (
    <>
      <BreadcrumbTitle title="Responder" />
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

      {employees.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <IconStack>
              <IconUsersGroup />
            </IconStack>
            <EmptyTitle>No tenés empleados asignados para evaluar</EmptyTitle>
            <EmptyDescription>
              Solo podés completar formularios BOS para empleados activos dentro de tu equipo de
              subordinados.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <BosEvaluationForm departments={departments} employees={employees} template={template} />
      )}
    </>
  );
}

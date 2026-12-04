import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden } from "next/navigation";

import { BosTemplateActions } from "@/components/bos/bos-template-actions";
import { BosTemplateHistory } from "@/components/bos/bos-template-history";
import { BosTemplateIntroduction } from "@/components/bos/bos-template-introduction";
import { BosTemplateResponses } from "@/components/bos/bos-template-responses";
import { BosTemplateResponsesDistribution } from "@/components/bos/bos-template-responses-distribution";
import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { Button } from "@/components/ui/button";
import { hasPermissions } from "@/lib/permissions";
import { getBosEvaluationFormData, getBosEvaluations } from "@/modules/bos-evaluation/actions/read";
import { getBosTemplateVersions } from "@/modules/bos-template/actions/history";
import { getBosTemplate } from "@/modules/bos-template/actions/read";

export async function generateMetadata({ params }: PageProps<"/bos/[code]">): Promise<Metadata> {
  if (!(await hasPermissions({ "bos-template": ["read"] }))) forbidden();

  const { code } = await params;

  return {
    title: `BOS ${code}`,
    description: `Detalle y respuestas de la plantilla BOS ${code}`,
  };
}

export default async function BosTemplatePage({ params }: PageProps<"/bos/[code]">) {
  if (!(await hasPermissions({ "bos-template": ["read"] }))) forbidden();

  const { code } = await params;
  const response = await getBosTemplate(code);

  if (!response.success) throw new Error(response.data.message);

  const template = response.data;

  const [
    canUpdate,
    canDeactivate,
    canReactivate,
    canViewHistory,
    canCreateEvaluation,
    canReadEvaluations,
    canDeleteEvaluation,
    canCreateAction,
  ] = await Promise.all([
    hasPermissions({ "bos-template": ["update"] }),
    hasPermissions({ "bos-template": ["deactivate"] }),
    hasPermissions({ "bos-template": ["reactivate"] }),
    hasPermissions({ "bos-template": ["history"] }),
    hasPermissions({ "bos-evaluation": ["create"] }),
    hasPermissions({ "bos-evaluation": ["read"] }),
    hasPermissions({ "bos-evaluation": ["delete"] }),
    hasPermissions({ action: ["create"] }),
  ]);

  const [versionsResponse, evaluationsResponse, formDataResponse] = await Promise.all([
    canViewHistory ? getBosTemplateVersions(template.id) : Promise.resolve(null),
    canReadEvaluations ? getBosEvaluations({ bosTemplateId: template.id }) : Promise.resolve(null),
    canCreateEvaluation && template.active ? getBosEvaluationFormData() : Promise.resolve(null),
  ]);

  if (versionsResponse && !versionsResponse.success) {
    throw new Error(versionsResponse.data.message);
  }

  const versions = versionsResponse?.success ? versionsResponse.data : [];
  const evaluations = evaluationsResponse?.success ? evaluationsResponse.data : [];
  const hasEligibleEmployees = Boolean(
    formDataResponse?.success && formDataResponse.data.employees.length > 0,
  );

  return (
    <>
      <BreadcrumbTitle title={template.code} />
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

        <BosTemplateActions
          active={template.active}
          canDeactivate={canDeactivate}
          canEvaluate={canCreateEvaluation && hasEligibleEmployees}
          canReactivate={canReactivate}
          canUpdate={canUpdate}
          template={template}
        />
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-6">
          <BosTemplateIntroduction showStatus={canUpdate} template={template} />
          {canReadEvaluations && <BosTemplateResponsesDistribution evaluations={evaluations} />}
        </div>

        {(canReadEvaluations || canViewHistory) && (
          <div className="flex flex-col gap-6">
            {canReadEvaluations && (
              <BosTemplateResponses
                canCreateAction={canCreateAction}
                canDelete={canDeleteEvaluation}
                evaluations={evaluations}
                templateItems={template.items}
              />
            )}
            {canViewHistory && <BosTemplateHistory versions={versions} />}
          </div>
        )}
      </div>
    </>
  );
}

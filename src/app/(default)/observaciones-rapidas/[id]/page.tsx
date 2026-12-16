import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden, notFound } from "next/navigation";

import { ActionRelatedActions } from "@/components/action/action-related-actions";
import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { QuickObservationActions } from "@/components/quick-observation/quick-observation-actions";
import { QuickObservationAttachments } from "@/components/quick-observation/quick-observation-attachments";
import { QuickObservationIntroduction } from "@/components/quick-observation/quick-observation-introduction";
import { QuickObservationPeople } from "@/components/quick-observation/quick-observation-people";
import { Button } from "@/components/ui/button";
import { hasPermissions } from "@/lib/permissions";
import { hasCurrentActionOrigin } from "@/modules/action/util";
import { getQuickObservation } from "@/modules/quick-observation/actions/read";
import type { QuickObservationStatus } from "@/modules/quick-observation/types";
import { formatQuickObservationCode } from "@/modules/quick-observation/util";

export async function generateMetadata({
  params,
}: PageProps<"/observaciones-rapidas/[id]">): Promise<Metadata> {
  if (!(await hasPermissions({ "quick-observation": ["read"] }))) forbidden();

  const { id } = await params;
  const observationId = Number(id);

  if (!Number.isSafeInteger(observationId) || observationId <= 0) notFound();

  const code = formatQuickObservationCode(observationId);

  return {
    title: code,
    description: `Detalle de la observación rápida ${code}`,
  };
}

export default async function QuickObservationPage({
  params,
}: PageProps<"/observaciones-rapidas/[id]">) {
  if (!(await hasPermissions({ "quick-observation": ["read"] }))) forbidden();

  const { id } = await params;
  const observationId = Number(id);

  if (!Number.isSafeInteger(observationId) || observationId <= 0) notFound();

  const [response, canReview, canDelete] = await Promise.all([
    getQuickObservation(observationId),
    hasPermissions({ "quick-observation": ["review"] }),
    hasPermissions({ "quick-observation": ["delete"] }),
  ]);

  if (!response.success) throw new Error(response.data.message);

  const quickObservation = response.data;
  const hasLinkedActions =
    canDelete && !quickObservation.deletedAt
      ? await hasCurrentActionOrigin({ quickObservationId: quickObservation.id })
      : false;

  return (
    <>
      <BreadcrumbTitle title={formatQuickObservationCode(quickObservation.id)} />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Button
          className="w-full sm:w-auto"
          nativeButton={false}
          render={<Link href="/observaciones-rapidas" />}
          size="sm"
          variant="outline"
        >
          <IconArrowLeft />
          <span>Volver a observaciones rápidas</span>
        </Button>

        {!quickObservation.deletedAt && (
          <QuickObservationActions
            canDelete={canDelete && !hasLinkedActions}
            canReview={canReview}
            deletedAt={quickObservation.deletedAt}
            observationId={quickObservation.id}
            status={quickObservation.status as QuickObservationStatus}
          />
        )}
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <QuickObservationIntroduction className="flex-1" observation={quickObservation} />
        <QuickObservationPeople className="flex-1" observation={quickObservation} />
        <QuickObservationAttachments
          className="lg:col-span-2"
          attachments={quickObservation.attachments}
        />
        {quickObservation.status === "aprobado" && (
          <ActionRelatedActions
            canCreateForSource={!quickObservation.deletedAt}
            createHref={`/acciones/nueva?quickObservationId=${quickObservation.id}`}
            quickObservationId={quickObservation.id}
          />
        )}
      </div>
    </>
  );
}

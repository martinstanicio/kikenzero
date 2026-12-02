import { IconArrowLeft } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden, notFound } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { ActionActions } from "@/components/action/action-actions";
import { ActionHistory } from "@/components/action/action-history";
import { ActionIntroduction } from "@/components/action/action-introduction";
import { ActionOrigins } from "@/components/action/action-origins";
import { ActionPeople } from "@/components/action/action-people";
import { ActionStateHistory } from "@/components/action/action-state-history";
import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { Button } from "@/components/ui/button";
import { hasPermissions } from "@/lib/permissions";
import { getAction } from "@/modules/action/actions/read";
import { isActionStatus } from "@/modules/action/presentation";
import { getFiles } from "@/modules/file/actions/read";
import type { File } from "@/modules/file/types";

export async function generateMetadata({ params }: PageProps<"/acciones/[id]">): Promise<Metadata> {
  if (!(await hasPermissions({ action: ["read"] }))) forbidden();

  const { id } = await params;
  const actionId = Number(id);

  if (!Number.isSafeInteger(actionId) || actionId <= 0) notFound();

  const response = await getAction(actionId);

  if (!response.success) {
    return {
      title: `Acción #${actionId}`,
      description: `Detalle de la acción #${actionId}`,
    };
  }

  return {
    title: response.data.code,
    description: `Detalle de la acción ${response.data.code}`,
  };
}

export default async function ActionPage({ params }: PageProps<"/acciones/[id]">) {
  if (!(await hasPermissions({ action: ["read"] }))) forbidden();

  const { id } = await params;
  const actionId = Number(id);

  if (!Number.isSafeInteger(actionId) || actionId <= 0) notFound();

  const [response, user, canUpdate, canSubmit, canReview, canDelete, canViewHistory] =
    await Promise.all([
      getAction(actionId),
      getCurrentUser(),
      hasPermissions({ action: ["update"] }),
      hasPermissions({ action: ["submit"] }),
      hasPermissions({ action: ["review"] }),
      hasPermissions({ action: ["delete"] }),
      hasPermissions({ action: ["history"] }),
    ]);

  if (!response.success) throw new Error(response.data.message);

  const action = response.data;
  const latestVersion = action.versions[0];
  const latestState = action.states[0];

  if (!latestVersion || !latestState) notFound();

  if (!isActionStatus(latestState.state)) {
    throw new Error(`Estado de acción desconocido: ${latestState.state}`);
  }

  const currentUserId = Number(user.id);
  const isResponsible = latestVersion.responsibles.some(
    (responsible) => responsible.id === currentUserId,
  );
  const isEditableState = latestState.state === "abierta" || latestState.state === "rechazada";

  const canEdit = isEditableState && (canUpdate || (isResponsible && !canReview));
  const canSubmitAction = canSubmit && isResponsible && isEditableState;
  const canReviewAction = canReview && latestState.state === "en_revision";
  const canDeleteAction = canDelete && latestState.state === "abierta";
  const showModificationHistory = canViewHistory || isResponsible || action.versions.length > 1;

  let files: File[] = [];

  if (canSubmitAction || canReviewAction) {
    const fileResponse = await getFiles();

    if (!fileResponse.success) throw new Error(fileResponse.data.message);

    files = fileResponse.data;
  }

  return (
    <>
      <BreadcrumbTitle title={action.code} />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Button
          className="w-full sm:w-auto"
          nativeButton={false}
          render={<Link href="/acciones" />}
          size="sm"
          variant="outline"
        >
          <IconArrowLeft />
          <span>Volver a acciones</span>
        </Button>

        <ActionActions
          actionId={action.id}
          canDelete={canDeleteAction}
          canEdit={canEdit}
          canReview={canReviewAction}
          canSubmit={canSubmitAction}
          files={files}
          status={latestState.state}
        />
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-6">
          <ActionIntroduction action={action} />
          <ActionOrigins version={latestVersion} />
        </div>
        <div className="flex flex-col gap-6">
          <ActionPeople action={action} />
          <ActionStateHistory states={action.states} />
          {showModificationHistory && <ActionHistory versions={action.versions} />}
        </div>
      </div>
    </>
  );
}

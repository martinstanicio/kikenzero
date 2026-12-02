import type { Metadata } from "next";
import { forbidden } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { ActionList } from "@/components/action/action-list";
import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { hasPermissions } from "@/lib/permissions";
import { getActions } from "@/modules/action/actions/read";

export const metadata: Metadata = {
  title: "Acciones",
  description: "Seguimiento de acciones correctivas y preventivas.",
};

export default async function ActionsPage() {
  if (!(await hasPermissions({ action: ["read"] }))) forbidden();

  const [response, user, canCreate] = await Promise.all([
    getActions(),
    getCurrentUser(),
    hasPermissions({ action: ["create"] }),
  ]);

  if (!response.success) throw new Error(response.data.message);

  return (
    <>
      <BreadcrumbTitle title="Acciones" />
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Acciones</h1>
        <p className="text-sm text-muted-foreground">
          Seguimiento de acciones correctivas y preventivas.
        </p>
      </div>

      <ActionList actions={response.data} canCreate={canCreate} currentUserId={Number(user.id)} />
    </>
  );
}

import type { Metadata } from "next";
import { forbidden } from "next/navigation";

import { getCurrentUser } from "@/auth";
import { ActionList } from "@/components/action/action-list";
import { BreadcrumbTitle } from "@/components/breadcrumb-provider";
import { hasPermissions } from "@/lib/permissions";
import { getActions } from "@/modules/action/actions/read";

export const metadata: Metadata = {
  title: "Acciones",
  description: "Seguimiento de acciones correctivas y preventivas",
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
    <div className="flex flex-1 flex-col gap-6 p-6">
      <BreadcrumbTitle title="Acciones" />
      <ActionList actions={response.data} canCreate={canCreate} currentUserId={Number(user.id)} />
    </div>
  );
}

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth, getCurrentSession } from "@/auth";
import { Permissions } from "@/auth/permissions";

export async function hasPermissions(permissions: Permissions): Promise<boolean> {
  const session = await getCurrentSession();

  if (!session) redirect("/login");

  const res = await auth.api.userHasPermission({
    body: {
      permissions,
      userId: session.user.id,
    },
    headers: await headers(),
  });

  return Boolean(res?.success);
}

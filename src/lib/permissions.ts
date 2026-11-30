import { redirect } from "next/navigation";

import { auth, getCurrentSession } from "@/auth";
import { Permissions, type UserRole } from "@/auth/permissions";

export async function hasPermissions(permissions: Permissions): Promise<boolean> {
  const session = await getCurrentSession();

  if (!session) redirect("/login");

  const res = await auth.api.userHasPermission({
    body: {
      permissions,
      role: (session.user.role as UserRole | null | undefined) ?? undefined,
      userId: session.user.id,
    },
  });

  return Boolean(res?.success);
}

export async function hasAnyPermissions(permissions: Permissions[]): Promise<boolean> {
  if (permissions.length === 0) return false;

  const results = await Promise.all(permissions.map((permission) => hasPermissions(permission)));

  return results.some(Boolean);
}

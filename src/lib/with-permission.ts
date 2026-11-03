import { headers } from "next/headers";

import { auth, getCurrentSession } from "@/auth";
import type { Permissions } from "@/auth/permissions";

export function withPermission<Args extends unknown[], Return>(
  permissions: Permissions,
  handler: (...args: Args) => Return,
): (...args: Args) => Promise<Awaited<Return>> {
  return async (...args: Args): Promise<Awaited<Return>> => {
    const session = await getCurrentSession();

    if (!session) throw new Error("Unauthorized: no session found.");

    const res = await auth.api.userHasPermission({
      body: {
        permissions,
        userId: session.user.id,
      },
      headers: await headers(),
    });

    if (!res?.success) throw new Error("Unauthorized: missing permissions.");

    return await handler(...args);
  };
}

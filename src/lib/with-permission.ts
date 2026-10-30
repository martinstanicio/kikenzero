import { authClient } from "@/auth/client";
import type { Permissions } from "@/auth/permissions";

export function withPermission<Args extends unknown[], Return>(
  permissions: Permissions,
  handler: (...args: Args) => Return,
): (...args: Args) => Promise<Awaited<Return>> {
  return async (...args: Args): Promise<Awaited<Return>> => {
    const session = authClient.useSession();

    if (!session.data) throw new Error("Unauthorized: no session found.");

    const res = await authClient.admin.hasPermission({
      permissions,
      userId: session.data.user.id,
    });

    if (!res.data?.success) throw new Error("Unauthorized: missing permissions.");

    return await handler(...args);
  };
}

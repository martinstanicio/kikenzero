import { authClient } from "@/auth/client";
import { statement } from "@/auth/permissions";

type Statements = typeof statement;

export type PermissionString = {
  [K in keyof Statements]: Statements[K] extends readonly (infer A extends string)[]
    ? `${K & string}:${A}`
    : never;
}[keyof Statements];

export function withPermission<Args extends unknown[], Return>(
  permission: PermissionString,
  handler: (...args: Args) => Return,
): (...args: Args) => Promise<Awaited<Return>> {
  const [resource, action] = permission.split(":") as [keyof Statements, string];

  return async (...args: Args): Promise<Awaited<Return>> => {
    const res = await authClient.admin.hasPermission({
      permissions: { [resource]: [action] },
    } as Parameters<typeof authClient.admin.hasPermission>[0]);

    if (!res.data?.success) throw new Error(`Unauthorized: missing permission '${permission}'`);

    return await handler(...args);
  };
}

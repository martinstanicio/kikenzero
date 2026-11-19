import { createAccessControl } from "better-auth/plugins/access";
import { adminAc, defaultStatements } from "better-auth/plugins/admin/access";

import { permissionStatement } from "@/generated/permissions";

export const statement = {
  ...defaultStatements,
  ...permissionStatement,
} as const;

export const ac = createAccessControl(statement);

export const tm = ac.newRole({
  employee: ["read"],
  incident: ["read"],
  "quick-observation": ["create", "read"],
  severity: ["read"],
});

export const tl = ac.newRole({
  ...tm.statements,
});

export const gl = ac.newRole({
  ...tl.statements,
});

export const hse = ac.newRole({
  ...tm.statements,
  employee: ["read"],
  incident: ["create", "read", "delete"],
  "quick-observation": ["create", "delete", "read", "review"],
  severity: ["create", "read", "update", "delete"],
});

export const management = ac.newRole({
  ...tm.statements,
});

export const admin = ac.newRole({
  ...adminAc.statements,
  ...permissionStatement,
});

export const roles = { tm, tl, gl, hse, management, admin } as const;

type Statements = typeof statement;

export type Permissions = {
  readonly [K in keyof Statements]?: Statements[K][number][] | undefined;
};

export type UserRole = keyof typeof roles;

export const roleLabels: Record<UserRole, string> = {
  tm: "Team Member",
  tl: "Team Leader",
  gl: "Group Leader",
  hse: "HSE",
  management: "Gerencia",
  admin: "Administrador",
};

export const getRoleLabel = (role?: string | null): string => {
  if (!role) return "";

  return roleLabels[role as UserRole] ?? role;
};

import { createAccessControl } from "better-auth/plugins/access";
import { adminAc, defaultStatements } from "better-auth/plugins/admin/access";

import { permissionStatement } from "@/generated/permissions";

export const statement = {
  ...defaultStatements,
  ...permissionStatement,
} as const;

export const ac = createAccessControl(statement);

export const tm = ac.newRole({
  classification: ["read"],
  "corporate-safety-program": ["read"],
  "degree-of-injury": ["read"],
  department: ["read"],
  employee: ["read"],
  "employment-type": ["read"],
  "external-person": ["read"],
  file: ["read"],
  incident: ["read"],
  "injury-consequence": ["read"],
  "job-type": ["read"],
  "operation-procedure": ["read"],
  "personal-protective-equipment": ["read"],
  "potential-harm": ["read"],
  "quick-observation": ["create", "read"],
  severity: ["read"],
  "shop-axis": ["read"],
  "work-classification": ["read"],
  "work-frequency": ["read"],
  "yokoten-rank": ["read"],
});

export const tl = ac.newRole({
  ...tm.statements,
});

export const gl = ac.newRole({
  ...tl.statements,
});

export const hse = ac.newRole({
  ...tm.statements,
  classification: ["create", "read", "update", "delete"],
  "corporate-safety-program": ["create", "read", "update", "delete"],
  "degree-of-injury": ["create", "read", "update", "delete"],
  department: ["create", "read", "update", "delete"],
  "employment-type": ["create", "read", "update", "delete"],
  "external-person": ["create", "read", "update", "delete", "restore"],
  incident: ["create", "read", "delete"],
  "injury-consequence": ["create", "read", "update", "delete"],
  "job-type": ["create", "read", "update", "delete"],
  "operation-procedure": ["create", "read", "update", "delete"],
  "personal-protective-equipment": ["create", "read", "update", "delete"],
  "potential-harm": ["create", "read", "update", "delete"],
  "quick-observation": ["create", "delete", "read", "review"],
  severity: ["create", "read", "update", "delete"],
  "shop-axis": ["create", "read", "update", "delete"],
  "work-classification": ["create", "read", "update", "delete"],
  "work-frequency": ["create", "read", "update", "delete"],
  "yokoten-rank": ["create", "read", "update", "delete"],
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

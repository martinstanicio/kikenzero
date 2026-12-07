import { createAccessControl } from "better-auth/plugins/access";
import { adminAc, defaultStatements } from "better-auth/plugins/admin/access";

import { permissionStatement } from "@/generated/permissions";

export const statement = {
  ...defaultStatements,
  ...permissionStatement,
} as const;

export const ac = createAccessControl(statement);

export const tm = ac.newRole({
  action: ["read", "submit"],
  "bos-evaluation": ["read"],
  "bos-template": ["read"],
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
  action: ["create", "read", "submit"],
  "bos-evaluation": ["create", "read"],
  "bos-template": ["create", "read", "update"],
  incident: ["create", "read"],
});

export const gl = ac.newRole({
  ...tl.statements,
});

export const hse = ac.newRole({
  ...tm.statements,
  action: ["create", "delete", "history", "read", "review", "submit", "update"],
  "bos-evaluation": ["create", "delete", "read"],
  "bos-template": ["create", "deactivate", "history", "reactivate", "read", "update"],
  classification: ["create", "read", "update", "deactivate", "reactivate", "delete", "history"],
  "corporate-safety-program": [
    "create",
    "read",
    "update",
    "deactivate",
    "reactivate",
    "delete",
    "history",
  ],
  "degree-of-injury": ["create", "read", "update", "deactivate", "reactivate", "delete", "history"],
  department: ["create", "read", "update", "deactivate", "reactivate", "delete", "history"],
  "employment-type": ["create", "read", "update", "deactivate", "reactivate", "delete", "history"],
  "external-person": ["create", "read", "update", "deactivate", "reactivate", "delete", "history"],
  incident: ["create", "read", "update", "deactivate", "reactivate", "history"],
  "injury-consequence": [
    "create",
    "read",
    "update",
    "deactivate",
    "reactivate",
    "delete",
    "history",
  ],
  "job-type": ["create", "read", "update", "deactivate", "reactivate", "delete", "history"],
  "operation-procedure": [
    "create",
    "read",
    "update",
    "deactivate",
    "reactivate",
    "delete",
    "history",
  ],
  "personal-protective-equipment": [
    "create",
    "read",
    "update",
    "deactivate",
    "reactivate",
    "delete",
    "history",
  ],
  "potential-harm": ["create", "read", "update", "deactivate", "reactivate", "delete", "history"],
  "quick-observation": ["create", "delete", "read", "review"],
  severity: ["create", "read", "update", "deactivate", "reactivate", "delete", "history"],
  "shop-axis": ["create", "read", "update", "deactivate", "reactivate", "delete", "history"],
  "work-classification": [
    "create",
    "read",
    "update",
    "deactivate",
    "reactivate",
    "delete",
    "history",
  ],
  "work-frequency": ["create", "read", "update", "deactivate", "reactivate", "delete", "history"],
  "yokoten-rank": ["create", "read", "update", "deactivate", "reactivate", "delete", "history"],
});

export const management = ac.newRole({
  ...tm.statements,
  action: ["history", "read", "submit"],
  "bos-template": ["history", "read"],
  classification: ["read", "history"],
  "corporate-safety-program": ["read", "history"],
  "degree-of-injury": ["read", "history"],
  department: ["read", "history"],
  "employment-type": ["read", "history"],
  "external-person": ["read", "history"],
  incident: ["read", "history"],
  "injury-consequence": ["read", "history"],
  "job-type": ["read", "history"],
  "operation-procedure": ["read", "history"],
  "personal-protective-equipment": ["read", "history"],
  "potential-harm": ["read", "history"],
  severity: ["read", "history"],
  "shop-axis": ["read", "history"],
  "work-classification": ["read", "history"],
  "work-frequency": ["read", "history"],
  "yokoten-rank": ["read", "history"],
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

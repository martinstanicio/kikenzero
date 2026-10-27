import { createAccessControl } from "better-auth/plugins/access";
import { adminAc, defaultStatements } from "better-auth/plugins/admin/access";

export const statement = {
  ...defaultStatements,
} as const;

export const ac = createAccessControl(statement);

export const tm = ac.newRole({});

export const tl = ac.newRole({});

export const gl = ac.newRole({});

export const hse = ac.newRole({});

export const management = ac.newRole({});

export const admin = ac.newRole({
  ...adminAc.statements,
});

export const roles = {
  tm,
  tl,
  gl,
  hse,
  management,
  admin,
} as const;

export type UserRole = keyof typeof roles;

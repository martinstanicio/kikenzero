import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { admin } from "better-auth/plugins";
import { username } from "better-auth/plugins/username";
import { headers } from "next/headers";
import { cache } from "react";

import { prisma } from "@/lib/prisma";

import { ac, roles } from "./permissions";

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "sqlserver" }),
  user: {
    modelName: "employee",
    additionalFields: {
      position: {
        type: "string",
        required: true,
      },
      organizationalUnit: {
        type: "string",
        required: true,
      },
      supervisorId: {
        type: "number",
        required: true,
      },
      active: {
        type: "boolean",
        required: false,
        defaultValue: true,
      },
    },
  },
  advanced: {
    database: {
      generateId: "serial",
    },
  },
  emailAndPassword: { enabled: true },
  plugins: [
    username({
      minUsernameLength: 1,
      displayUsername: false,
      immutableUsername: true,
      usernameValidator: (val) => /^\d+$/.test(val),
      usernameNormalization: (val) => Number(val) as any,
    }),
    admin({
      ac,
      roles,
      defaultRole: "tm",
      adminRoles: ["admin"],
    }),
  ],
});

export type Session = typeof auth.$Infer.Session;
export type User = typeof auth.$Infer.Session.user;

export const getCurrentSession = cache(async (): Promise<Session | null> => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return session;
});

export const getCurrentUser = cache(async (): Promise<User> => {
  const session = await getCurrentSession();

  if (!session?.user) throw new Error("Usuario no autenticado.");

  return session.user;
});

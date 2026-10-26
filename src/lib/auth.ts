import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { username } from "better-auth/plugins/username";

import { prisma } from "@/lib/prisma";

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
      status: {
        type: "string",
        required: false,
        defaultValue: "Activo",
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
      displayUsername: false,
      immutableUsername: true,
      usernameValidator: (val) => /^\d+$/.test(val),
      usernameNormalization: (val) => Number(val) as any,
    }),
  ],
});

export type Session = typeof auth.$Infer.Session;

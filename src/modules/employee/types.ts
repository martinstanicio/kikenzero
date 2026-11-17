import type { Prisma } from "@/generated/prisma/client";

export type { Employee, Role } from "@/generated/prisma/client";

export type EmployeeWithDetails = Prisma.EmployeeGetPayload<{
  include: {
    roles: true;
  };
}>;

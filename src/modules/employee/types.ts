import type { Prisma } from "@/generated/prisma/client";

export type { Employee, Role } from "@/generated/prisma/client";

export type EmployeeWithDetails = Prisma.EmployeeGetPayload<{
  include: {
    roles: true;
  };
}>;

export type EmployeeWithHierarchy = Prisma.EmployeeGetPayload<{
  include: {
    roles: true;
    supervisor: {
      include: {
        roles: true;
      };
    };
    subordinates: {
      include: {
        roles: true;
      };
    };
  };
}>;

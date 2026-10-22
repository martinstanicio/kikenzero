import { PrismaMssql } from "@prisma/adapter-mssql";

import { PrismaClient } from "@/generated/prisma/client";
import { env } from "@/lib/env";

const adapter = new PrismaMssql(env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

export { prisma };

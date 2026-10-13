import "dotenv/config";
import { PrismaMssql } from "@prisma/adapter-mssql";
import { PrismaClient } from "../generated/prisma/client";

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL)
  throw new Error("DATABASE_URL is not defined in environment variables.");

const adapter = new PrismaMssql(DATABASE_URL);
const prisma = new PrismaClient({ adapter });

export { prisma };

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client.js";
import { databaseUrl } from "./config.js";

// pg-pool does not interpret Prisma 6's connection_limit parameter.
const limits = new URL(databaseUrl).searchParams.getAll("connection_limit");
if (limits.length > 1 || (limits.length === 1 && !/^[1-5]$/.test(limits[0]))) {
  throw new Error("connection_limit deve ser um único inteiro de 1 a 5");
}
const adapter = new PrismaPg({
  connectionString: databaseUrl,
  connectionTimeoutMillis: 5000,
  max: Number(limits[0] ?? 5),
});
const prisma = new PrismaClient({ adapter });
export default prisma;

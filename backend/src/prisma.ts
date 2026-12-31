import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client.js";
import { databaseUrl } from "./config.js";
const adapter = new PrismaPg({
  connectionString: databaseUrl,
  connectionTimeoutMillis: 5000,
  max: 5,
});
const prisma = new PrismaClient({ adapter });
export default prisma;

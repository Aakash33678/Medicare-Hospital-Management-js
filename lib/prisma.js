import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

// Prevent multiple instances of Prisma Client in development with HMR

const globalForPrisma = globalThis;

if (!globalForPrisma.pgPool) {
	globalForPrisma.pgPool = new Pool({
		connectionString: process.env.DATABASE_URL,
	});
}

const adapter = new PrismaPg(globalForPrisma.pgPool);
const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
	globalForPrisma.prisma = prisma;
}

export default prisma;

import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient() {
  // Get DATABASE_URL from environment
  const databaseUrl = process.env.DATABASE_URL;
  
  if (!databaseUrl) {
    const errorMsg = `DATABASE_URL is not set in environment variables.
    
    Please ensure:
    1. .env file exists in the project root with DATABASE_URL="..."
    2. Next.js is properly loading environment variables
    3. For development: try npm run dev again or delete .next folder
    4. For production: set DATABASE_URL environment variable
    
    Current process.env keys: ${Object.keys(process.env).slice(0, 10).join(", ")}`;
    
    console.error("❌", errorMsg);
    throw new Error(errorMsg);
  }

  console.log("✅ Prisma initializing with DATABASE_URL");
  const adapter = new PrismaNeon({ connectionString: databaseUrl });
  return new PrismaClient({ adapter } as any);
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

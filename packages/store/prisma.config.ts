import "dotenv/config";
import { defineConfig } from "prisma/config";

// Prisma 7 no longer reads .env itself, so load it here.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env.DATABASE_URL,
  },
});

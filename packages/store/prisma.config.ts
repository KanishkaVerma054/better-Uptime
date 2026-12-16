import "dotenv/config";
import { defineConfig, env } from "prisma/config";

// Prisma 7 no longer reads .env itself, so load it here.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});

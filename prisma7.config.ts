import { config } from "dotenv";
import { defineConfig, env } from "prisma/config";

// Load local env file for development; on the deploy platform, variables come from its settings
config({ path: ".env.local" });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: {
    // Fail loudly if the direct (unpooled) URL is missing, instead of silently using the pooled one
    url: env("DATABASE_URL_UNPOOLED"),
  },
});
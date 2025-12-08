import "dotenv/config";
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  out: "./drizzle",
  schema: "./src/db/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "",
  },

  // Verbose logging for debugging migration issues
  verbose: true,

  // Strict mode for safer migrations (prevents destructive changes)
  strict: true,

  casing: "snake_case",
});

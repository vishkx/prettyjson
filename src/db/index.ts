import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

// Create a function to get the database connection
// This allows for lazy initialization and better error handling
function createDb() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error(
      "DATABASE_URL environment variable is not set. " +
        "Please add your NeonDB connection string to .env file."
    );
  }

  const sql = neon(databaseUrl);
  return drizzle(sql, { schema });
}

// Export a getter function for the db instance
// This ensures the error is thrown at runtime when db is accessed, not at import time
let _db: ReturnType<typeof createDb> | null = null;

export function getDb() {
  if (!_db) {
    _db = createDb();
  }
  return _db;
}

// For convenience, also export schema
export { schema };
export * from "./schema";

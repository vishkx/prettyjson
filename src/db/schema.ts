import {
  pgTable,
  uuid,
  text,
  timestamp,
  boolean,
  integer,
} from "drizzle-orm/pg-core";

// Shareable JSON table for storing shared JSON data
export const shareableJson = pgTable("shareable_json", {
  id: uuid("id").defaultRandom().primaryKey(),
  jsonData: text("json_data").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  isPublic: boolean("is_public").default(true),
  accessCount: integer("access_count").default(0),
  title: text("title"),
});

// TypeScript types inferred from schema
export type ShareableJson = typeof shareableJson.$inferSelect;
export type NewShareableJson = typeof shareableJson.$inferInsert;

import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const governanceTable = pgTable("governance_documents", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  type: text("type").notNull(),
  description: text("description"),
  fileUrl: text("file_url").notNull(),
  year: integer("year").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertGovernanceSchema = createInsertSchema(governanceTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertGovernanceDocument = z.infer<typeof insertGovernanceSchema>;
export type GovernanceDocument = typeof governanceTable.$inferSelect;

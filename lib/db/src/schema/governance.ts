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
  sectionId: integer("section_id"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const governanceSectionsTable = pgTable("governance_sections", {
  id: serial("id").primaryKey(),
  year: integer("year").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const governanceFilesTable = pgTable("governance_files", {
  id: serial("id").primaryKey(),
  sectionId: integer("section_id").notNull(),
  title: text("title").notNull(),
  fileUrl: text("file_url").notNull(),
  fileType: text("file_type").notNull().default("pdf"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertGovernanceSchema = createInsertSchema(governanceTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertGovernanceDocument = z.infer<typeof insertGovernanceSchema>;
export type GovernanceDocument = typeof governanceTable.$inferSelect;

export const insertGovernanceSectionSchema = createInsertSchema(governanceSectionsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertGovernanceSection = z.infer<typeof insertGovernanceSectionSchema>;
export type GovernanceSection = typeof governanceSectionsTable.$inferSelect;

export const insertGovernanceFileSchema = createInsertSchema(governanceFilesTable).omit({ id: true, createdAt: true });
export type InsertGovernanceFile = z.infer<typeof insertGovernanceFileSchema>;
export type GovernanceFile = typeof governanceFilesTable.$inferSelect;

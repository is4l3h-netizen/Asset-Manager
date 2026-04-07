import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const programAreasTable = pgTable("program_areas", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  subtitle: text("subtitle"),
  description: text("description").notNull(),
  content: text("content"),
  iconName: text("icon_name").notNull().default("Shield"),
  color: text("color").notNull().default("#1B2B6B"),
  imageUrl: text("image_url"),
  objectives: text("objectives"),
  targetAudience: text("target_audience"),
  outcomes: text("outcomes"),
  sortOrder: integer("sort_order").notNull().default(0),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertProgramAreaSchema = createInsertSchema(programAreasTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertProgramArea = z.infer<typeof insertProgramAreaSchema>;
export type ProgramArea = typeof programAreasTable.$inferSelect;

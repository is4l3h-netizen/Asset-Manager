import { pgTable, text, serial, integer, timestamp, boolean, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const projectsTable = pgTable(
  "projects",
  {
    id: serial("id").primaryKey(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    content: text("content"),
    status: text("status").notNull().default("active"),
    category: text("category").notNull(),
    targetAudience: text("target_audience").notNull(),
    goals: text("goals").notNull(),
    beneficiariesCount: integer("beneficiaries_count"),
    trainingSessionsCount: integer("training_sessions_count"),
    completionPercentage: integer("completion_percentage"),
    imageUrl: text("image_url"),
    galleryImages: text("gallery_images"),
    startDate: text("start_date"),
    endDate: text("end_date"),
    donationEnabled: boolean("donation_enabled").notNull().default(false),
    donationUrl: text("donation_url"),
    donationAmount: integer("donation_amount"),
    metaTitle: text("meta_title"),
    metaDescription: text("meta_description"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
  },
  (table) => ({
    statusIdx: index("projects_status_idx").on(table.status),
    categoryIdx: index("projects_category_idx").on(table.category),
  }),
);

export const insertProjectSchema = createInsertSchema(projectsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = typeof projectsTable.$inferSelect;
